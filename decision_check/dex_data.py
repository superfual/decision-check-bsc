"""Read-only reference-pool OHLCV for BSC. Missing intervals are never filled."""
import json
import os
import re
import time
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from .market import DataError
from .profile_data import DELTAS, PROFILES, bars_at_cutoff

PROVIDER = 'https://pro-api.coingecko.com/api/v3/onchain/networks/bsc/pools'
BINANCE_KLINE = 'https://dquery.sintral.io/u-kline/v1/k-line/candles'
ADDRESS = re.compile(r'0x[0-9a-f]{40}')


def address(value):
    if not isinstance(value, str) or not ADDRESS.fullmatch(value.lower()):
        raise DataError('INVALID_BSC_ADDRESS')
    return value.lower()


def validate_dex_snapshot(snapshot):
    if (snapshot.get('schema'), snapshot.get('venue'), snapshot.get('market'),
            snapshot.get('chain_id'), snapshot.get('profile'), snapshot.get('kind')) != (
            'decision-check.dex-snapshot.v1', 'DEX', 'BSC', 56, 'SWING', 'OBSERVED'):
        raise DataError('INVALID_DEX_SCOPE')
    token = address(snapshot.get('symbol'))
    cutoff = snapshot.get('cutoff_ms')
    if snapshot.get('currency') != 'USD' or type(cutoff) is not int or cutoff <= 0:
        raise DataError('INVALID_DEX_PROVENANCE')
    scope = snapshot.get('scope')
    if scope == 'REFERENCE_POOL':
        pool = address(snapshot.get('pool_address'))
        quote = address(snapshot.get('pool_other_token'))
        if quote == token or snapshot.get('source') != f'{PROVIDER}/{pool}/ohlcv':
            raise DataError('INVALID_DEX_PROVENANCE')
    elif scope == 'TOKEN_PROVIDER_SERIES':
        if snapshot.get('source') != BINANCE_KLINE or snapshot.get('pool_address') is not None:
            raise DataError('INVALID_DEX_PROVENANCE')
    else:
        raise DataError('INVALID_DEX_PROVENANCE')
    bars = snapshot.get('bars', {})
    counts = PROFILES['SWING']['counts']
    if set(bars) != set(counts):
        raise DataError('PROFILE_TIMEFRAMES_MISMATCH')
    for interval, count in counts.items():
        if len(bars[interval]) != count:
            raise DataError('WRONG_CANDLE_COUNT')
        bars_at_cutoff(bars[interval], interval, count, cutoff)


def fetch_candles(url):
    key = os.environ.get('DECISION_CHECK_COINGECKO_KEY')
    if not key:
        raise DataError('DEX_SOURCE_CREDENTIAL_REQUIRED')
    try:
        with urlopen(Request(url, headers={'x-cg-pro-api-key': key}), timeout=10) as response:
            return json.load(response)
    except (URLError, OSError, ValueError) as exc:
        raise DataError('DEX_SOURCE_UNAVAILABLE') from exc


def collect_dex_snapshot(token, pool, *, request=fetch_candles, cutoff_ms=None):
    token, pool = address(token), address(pool)
    cutoff = time.time_ns() // 1_000_000 if cutoff_ms is None else cutoff_ms
    if type(cutoff) is not int or cutoff <= 0:
        raise DataError('INVALID_DEX_CUTOFF')
    source = f'{PROVIDER}/{pool}/ohlcv'
    bars, other_tokens = {}, set()
    for interval, count in PROFILES['SWING']['counts'].items():
        timeframe, aggregate = {'1d': ('day', 1), '4h': ('hour', 4), '1h': ('hour', 1)}[interval]
        params = urlencode({'aggregate': aggregate, 'limit': count+2, 'token': token,
                            'currency': 'usd', 'include_empty_intervals': 'false',
                            'before_timestamp': (cutoff-1)//1000})
        response = request(f'{source}/{timeframe}?{params}')
        try:
            assets = {address(response['meta'][side]['address']) for side in ('base', 'quote')}
            if token not in assets or len(assets) != 2:
                raise DataError('POOL_TOKEN_MISMATCH')
            other_tokens.update(assets - {token})
            raw = response['data']['attributes']['ohlcv_list']
            if not isinstance(raw, list) or len(raw) > count+2:
                raise DataError('INVALID_DEX_CANDLES')
            converted = []
            for row in raw:
                if not isinstance(row, list) or len(row) != 6 or type(row[0]) is not int:
                    raise DataError('INVALID_DEX_CANDLE')
                opened = row[0]*1000
                converted.append([opened, *row[1:], opened+DELTAS[interval]-1])
        except (KeyError, TypeError) as exc:
            raise DataError('INVALID_DEX_RESPONSE') from exc
        bars[interval] = bars_at_cutoff(sorted(converted, key=lambda r: r[0]), interval, count, cutoff)
    if len(other_tokens) != 1:
        raise DataError('POOL_SCOPE_CHANGED')
    snapshot = {'schema': 'decision-check.dex-snapshot.v1', 'venue': 'DEX', 'market': 'BSC',
                'chain_id': 56, 'symbol': token, 'pool_address': pool,
                'pool_other_token': other_tokens.pop(), 'profile': 'SWING', 'kind': 'OBSERVED',
                'cutoff_ms': cutoff, 'source': source, 'scope': 'REFERENCE_POOL',
                'currency': 'USD', 'bars': bars}
    validate_dex_snapshot(snapshot)
    return snapshot


def fetch_binance_candles(url):
    headers = {'User-Agent': 'binance-web3/2.0 (Skill)', 'Accept-Encoding': 'identity'}
    try:
        with urlopen(Request(url, headers=headers), timeout=10) as response:
            return json.load(response)
    except (URLError, OSError, ValueError) as exc:
        raise DataError('DEX_SOURCE_UNAVAILABLE') from exc


def collect_binance_token_snapshot(token, *, request=fetch_binance_candles, cutoff_ms=None):
    """Read the documented Wallet Skill price series, whose pool composition is unspecified."""
    token = address(token)
    cutoff = time.time_ns() // 1_000_000 if cutoff_ms is None else cutoff_ms
    if type(cutoff) is not int or cutoff <= 0:
        raise DataError('INVALID_DEX_CUTOFF')
    bars = {}
    for interval, count in PROFILES['SWING']['counts'].items():
        params = urlencode({'platform': 'bsc', 'address': token, 'interval': interval,
                            'limit': count + 2, 'to': cutoff - 1, 'pm': 'p'})
        response = request(f'{BINANCE_KLINE}?{params}')
        try:
            if str(response['status']['error_code']) != '0':
                raise DataError('DEX_SOURCE_REJECTED_REQUEST')
            raw = response['data']
        except (KeyError, TypeError) as exc:
            raise DataError('INVALID_DEX_RESPONSE') from exc
        if not isinstance(raw, list) or len(raw) > count + 2:
            raise DataError('INVALID_DEX_CANDLES')
        converted = []
        for row in raw:
            if (not isinstance(row, list) or len(row) != 7 or type(row[5]) is not int
                    or (row[6] is not None and (type(row[6]) is not int or row[6] < 0))):
                raise DataError('INVALID_DEX_CANDLE')
            if row[6] == 0:
                continue
            opened = row[5]
            converted.append([opened, *row[:5], opened + DELTAS[interval] - 1, row[6]])
        try:
            bars[interval] = bars_at_cutoff(sorted(converted, key=lambda r: r[0]), interval, count, cutoff)
        except DataError as exc:
            raise DataError(f'{interval}: {exc}') from exc
    snapshot = {'schema': 'decision-check.dex-snapshot.v1', 'venue': 'DEX', 'market': 'BSC',
                'chain_id': 56, 'symbol': token, 'pool_address': None, 'profile': 'SWING',
                'kind': 'OBSERVED', 'cutoff_ms': cutoff, 'source': BINANCE_KLINE,
                'scope': 'TOKEN_PROVIDER_SERIES', 'currency': 'USD', 'bars': bars}
    validate_dex_snapshot(snapshot)
    return snapshot
