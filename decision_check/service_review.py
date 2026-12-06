"""Combine read-only BSC market evidence and an optional supplied Spot scenario."""
import json
import sys

from .dex_data import address
from .dex_review import review
from .market import DataError, SpotRateLimit
from .web_review import market_review
from .portfolio_insider.brain import PortfolioInsiderAgent


def analyze_request(data):
    if data.get('market') in ('CEX', 'DEX'):
        return market_review(data)
    token = address(data['token'])
    scenario = data.get('portfolio')
    amounts = data.get('alternativeAmounts', [])
    if not isinstance(amounts, list) or len(amounts) > 10:
        raise DataError('INVALID_ALTERNATIVES')
    if scenario is None and amounts:
        raise DataError('PORTFOLIO_REQUIRED_FOR_ALTERNATIVES')
    if scenario is not None:
        if (not isinstance(scenario, dict) or address(data.get('portfolioToken')) != token
                or not isinstance(scenario.get('decision'), dict)
                or scenario['decision'].get('product') != 'SPOT'):
            raise DataError('PORTFOLIO_SCOPE_MISMATCH')
        portfolio = PortfolioInsiderAgent().run(scenario, alternative_amounts=amounts)
    market = review(token, data.get('pool'))
    if scenario is None:
        return market
    return {'schema': 'decision-check.combined-review.v1', 'market': market,
            'portfolio': portfolio, 'portfolio_binding': 'CALLER_SUPPLIED_TOKEN_SCOPE',
            'execution_feasibility': 'NOT_VERIFIED'}


if __name__ == '__main__':
    try:
        print(json.dumps(analyze_request(json.load(sys.stdin)), allow_nan=False))
    except SpotRateLimit as exc:
        print(json.dumps({'error': str(exc), 'retry_after': exc.retry_after}))
        sys.exit(2)
    except (DataError, KeyError, TypeError, ValueError) as exc:
        print(json.dumps({'error': str(exc)}))
        sys.exit(2)
