import json
from pathlib import Path
import unittest
from unittest.mock import patch

from decision_check.market import DataError
from decision_check.service_review import analyze_request

TOKEN = '0x' + 'ab' * 20


class ServiceReviewTests(unittest.TestCase):
    def setUp(self):
        fixture = Path(__file__).resolve().parents[1] / 'examples/portfolio-insider/bnb-dca-negative.input.json'
        self.scenario = json.loads(fixture.read_text(encoding='utf-8'))

    @patch('decision_check.service_review.review', return_value={'market': 'same evidence'})
    def test_combines_market_and_alternatives(self, market):
        result = analyze_request({'token': TOKEN, 'portfolioToken': TOKEN,
                                  'portfolio': self.scenario, 'alternativeAmounts': ['50', '0']})
        self.assertEqual(result['market'], {'market': 'same evidence'})
        p = result['portfolio']
        self.assertEqual(p['status'], 'ANALYTICAL_REVIEW_ONLY')
        self.assertEqual([float(row['amount']) for row in p['alternatives']], [50, 0])
        self.assertEqual(p['alternatives'][1]['cycle_scenario_nav'],
                         p['hold_unchanged']['cycle_scenario_nav'])
        self.assertEqual(result['execution_feasibility'], 'NOT_VERIFIED')
        market.assert_called_once_with(TOKEN, None)

    def test_rejects_missing_or_mismatched_scope(self):
        with self.assertRaisesRegex(DataError, 'PORTFOLIO_REQUIRED'):
            analyze_request({'token': TOKEN, 'alternativeAmounts': ['50']})
        with self.assertRaisesRegex(DataError, 'PORTFOLIO_SCOPE_MISMATCH'):
            analyze_request({'token': TOKEN, 'portfolioToken': '0x' + '01'*20,
                             'portfolio': self.scenario})
        self.scenario['decision']['product'] = 'LINEAR_FUTURES'
        with self.assertRaisesRegex(DataError, 'PORTFOLIO_SCOPE_MISMATCH'):
            analyze_request({'token': TOKEN, 'portfolioToken': TOKEN, 'portfolio': self.scenario})
