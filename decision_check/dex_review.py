"""Read-only BSC case review. Engine evidence is separate from DEX confirmation."""
import argparse
import json
from .dex_data import collect_binance_token_snapshot, collect_dex_snapshot
from .market import DataError, digest
from .market_brains import run_market_brains


def review(token, pool=None):
    snapshot = (collect_dex_snapshot(token, pool) if pool is not None
                else collect_binance_token_snapshot(token))
    pair = run_market_brains(snapshot)
    return {'schema': 'decision-check.dex-review.v1', 'snapshot': snapshot,
            'snapshot_sha256': digest(snapshot),
            'wyckoff': {k:v for k,v in pair['wyckoff'].items() if k != 'tapeout'},
            'smc': {k:v for k,v in pair['smc'].items() if k != 'tapeout'},
            'dex_confirmation': {'status': 'UNKNOWN',
                                 'reason': 'HISTORICAL_LIQUIDITY_AND_RETEST_NOT_VERIFIED'}}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--token', required=True)
    parser.add_argument('--pool', help='Use CoinGecko Pro for a specific BSC pool')
    args = parser.parse_args()
    try:
        print(json.dumps(review(args.token, args.pool), indent=2, allow_nan=False))
    except DataError as exc:
        parser.exit(1, f'{exc}\n')


if __name__ == '__main__':
    main()
