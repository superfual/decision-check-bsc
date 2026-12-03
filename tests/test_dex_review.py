import unittest
from urllib.parse import parse_qs, urlsplit

from decision_check.dex_data import collect_binance_token_snapshot, collect_dex_snapshot
from decision_check.market import DataError
from decision_check.market_brains import run_market_brains
from decision_check.profile_data import DELTAS

TOKEN = '0x' + 'ab'*20
POOL = '0x' + 'cd'*20
OTHER = '0x' + 'ef'*20
CUTOFF = 1794873600000


def response(url, *, gap=False, token=TOKEN):
    parsed = urlsplit(url)
    args = parse_qs(parsed.query)
    interval = '1d' if parsed.path.endswith('/day') else f"{args['aggregate'][0]}h"
    step = DELTAS[interval]
    latest = (CUTOFF//step)*step
    rows = [[(latest-i*step)//1000, 10, 11, 9, 10, 1000] for i in range(int(args['limit'][0]))]
    if gap:
        rows.pop(2)
    return {'meta': {'base': {'address': token}, 'quote': {'address': OTHER}},
            'data': {'attributes': {'ohlcv_list': rows}}}


class DexReviewTests(unittest.TestCase):
    def test_closed_pool_snapshot_runs_both_agents(self):
        snapshot = collect_dex_snapshot(TOKEN, POOL, request=response, cutoff_ms=CUTOFF)
        pair = run_market_brains(snapshot)
        self.assertEqual(snapshot['pool_address'], POOL)
        self.assertEqual(snapshot['bars']['1h'][-1][6], CUTOFF-1)
        self.assertEqual(pair['wyckoff']['snapshot_sha256'], pair['smc']['snapshot_sha256'])
        self.assertEqual(pair['wyckoff']['analysis_timeframe'], '4h')
        self.assertEqual(pair['smc']['analysis_timeframe'], '1h')
        for name in ('wyckoff', 'smc'):
            self.assertEqual(pair[name]['status'], 'ANALYZED')
            self.assertEqual(pair[name]['context_timeframe'], '4h')

    def test_missing_interval_does_not_become_flat_candle(self):
        with self.assertRaisesRegex(DataError, 'GAP_IN_CANDLES'):
            collect_dex_snapshot(TOKEN, POOL, request=lambda u: response(u, gap=True), cutoff_ms=CUTOFF)

    def test_wrong_token_is_rejected(self):
        with self.assertRaisesRegex(DataError, 'POOL_TOKEN_MISMATCH'):
            collect_dex_snapshot(TOKEN, POOL, request=lambda u: response(u, token=POOL), cutoff_ms=CUTOFF)

    def test_alternatives_share_budget_and_keep_existing_result(self):
        import json
        from pathlib import Path
        from decision_check.portfolio_insider import PortfolioInsiderAgent

        fixture = Path(__file__).resolve().parents[1] / 'examples/portfolio-insider/bnb-dca-negative.input.json'
        inputs = json.loads(fixture.read_text(encoding='utf8'))
        engine = PortfolioInsiderAgent()
        baseline = engine.run(inputs)
        result = engine.run(inputs, alternative_amounts=('50', '0'))
        alternatives = result.pop('alternatives')
        self.assertEqual(result, baseline)
        self.assertEqual([float(item['amount']) for item in alternatives], [50, 0])
        self.assertEqual(alternatives[1]['cycle_scenario_nav'], result['hold_unchanged']['cycle_scenario_nav'])
        self.assertEqual(float(alternatives[1]['decision_loss']), 0)

    def test_token_series_keeps_source_scope_and_rejects_sparse_data(self):
        def fixture(url):
            args = parse_qs(urlsplit(url).query)
            interval = args['interval'][0]
            self.assertEqual(args['address'], [TOKEN])
            self.assertEqual(args['to'], [str(CUTOFF-1)])
            step = DELTAS[interval]
            rows = [[10, 11, 9, 10, 1000, CUTOFF-i*step, 20]
                    for i in range(int(args['limit'][0]))]
            rows[1][6] = None  # Provider may omit trade count for a valid price candle.
            return {'status': {'error_code': '0'}, 'data': rows}
        snapshot = collect_binance_token_snapshot(TOKEN, request=fixture, cutoff_ms=CUTOFF)
        self.assertEqual(snapshot['scope'], 'TOKEN_PROVIDER_SERIES')
        self.assertIsNone(snapshot['bars']['1h'][-1][7])
        self.assertIsNone(snapshot['pool_address'])
        self.assertEqual(snapshot['bars']['1h'][-1][6], CUTOFF-1)
        self.assertEqual(run_market_brains(snapshot)['smc']['status'], 'ANALYZED')

        def sparse(url):
            result = fixture(url)
            result['data'] = result['data'][:1]
            return result
        with self.assertRaisesRegex(DataError, 'INSUFFICIENT_CLOSED_CANDLES'):
            collect_binance_token_snapshot(TOKEN, request=sparse, cutoff_ms=CUTOFF)
