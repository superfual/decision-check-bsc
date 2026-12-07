"""Load observed Binance Spot hourly archives and aggregate UTC candles."""
import csv
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from io import BytesIO, TextIOWrapper
from urllib.error import HTTPError, URLError
from urllib.request import urlopen
from zipfile import BadZipFile, ZipFile
import re

from .market import DataError

ARCHIVE = 'https://data.binance.vision/data/spot/'
HOUR = 3600000


def archive_rows(symbol, period, stamp):
    name = f'{symbol}-1h-{stamp}'
    url = f'{ARCHIVE}{period}/klines/{symbol}/1h/{name}.zip'
    try:
        with urlopen(url, timeout=5) as response:
            content = response.read(2_000_001)
        if len(content) > 2_000_000:
            raise DataError('SPOT_ARCHIVE_INVALID')
        with ZipFile(BytesIO(content)) as z:
            info = z.getinfo(name + '.csv')
            if info.file_size > 2_000_000:
                raise DataError('SPOT_ARCHIVE_INVALID')
            with z.open(info) as raw:
                result = {}
                for row in csv.reader(TextIOWrapper(raw, encoding='utf-8')):
                    opened = int(row[0])
                    if opened >= 10**15:
                        opened //= 1000
                    ended = int(row[6])
                    if ended >= 10**15:
                        ended //= 1000
                    if opened % HOUR or ended != opened + HOUR - 1 or opened in result:
                        raise DataError('SPOT_ARCHIVE_INVALID')
                    result[opened] = [opened, *row[1:6], ended]
                return result
    except HTTPError as exc:
        if exc.code in (403, 404):
            return {}
        raise DataError('SPOT_ARCHIVE_UNAVAILABLE') from exc
    except (URLError, OSError, ValueError, IndexError, KeyError, BadZipFile) as exc:
        raise DataError('SPOT_ARCHIVE_UNAVAILABLE') from exc


def archive_profile(symbol, counts):
    if not re.fullmatch(r'[A-Z0-9]{3,32}', symbol):
        raise DataError('SPOT_ARCHIVE_UNAVAILABLE')
    today = datetime.now(timezone.utc).date()
    with ThreadPoolExecutor(max_workers=10) as pool:
        recent = list(pool.map(lambda day: archive_rows(symbol, 'daily', day.isoformat()),
                               [today - timedelta(days=n) for n in (1, 2)]))
        if not any(recent):
            raise DataError('SPOT_ARCHIVE_UNAVAILABLE')
        offset = 1 if recent[0] else 2
        newest = today - timedelta(days=offset)
        end = newest + timedelta(days=1)
        start = end - timedelta(days=counts['1d'])
        days = [start + timedelta(days=n) for n in range(counts['1d'])]
        months = sorted({day.strftime('%Y-%m') for day in days if day.month != end.month or day.year != end.year})
        monthly = dict(zip(months, pool.map(lambda month: archive_rows(symbol, 'monthly', month), months)))
        hours = {}
        for rows in monthly.values():
            hours.update(rows)
        hours.update(recent[offset-1])
        missing = [day for day in days if int(datetime(day.year,day.month,day.day,tzinfo=timezone.utc).timestamp()*1000) not in hours]
        for rows in pool.map(lambda day: archive_rows(symbol, 'daily', day.isoformat()), missing):
            hours.update(rows)

    cutoff = int(datetime(end.year,end.month,end.day,tzinfo=timezone.utc).timestamp()*1000)
    bars = {}
    try:
        for interval, width in [('1d',24),('4h',4),('1h',1)]:
            step = width * HOUR
            bars[interval] = []
            for opened in range(cutoff-counts[interval]*step,cutoff,step):
                candles = [hours[hour] for hour in range(opened, opened+step, HOUR)]
                if width == 1:
                    bars[interval].append(candles[0])
                    continue
                bars[interval].append([opened,candles[0][1],max((c[2] for c in candles),key=Decimal),
                                       min((c[3] for c in candles),key=Decimal),candles[-1][4],
                                       str(sum(Decimal(c[5]) for c in candles)),opened+step-1])
    except (KeyError, InvalidOperation) as exc:
        raise DataError('SPOT_ARCHIVE_GAP') from exc
    return cutoff, bars
