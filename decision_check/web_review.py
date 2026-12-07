"""Read-only CEX/DEX report for the hackathon web interface."""
from .profile_data import collect_profile, collect_spot_archive
from .market_brains import run_market_brains
from .market import digest
from .dex_review import review


def market_review(data):
    if data['market'] == 'CEX':
        snapshot = (collect_spot_archive(data['symbol']) if data.get('_spotArchive') is True
                    else collect_profile(data['symbol'], 'SPOT', 'SWING'))
        results = run_market_brains(snapshot)
        return {'schema': 'decision-check.cex-review.v1', 'snapshot': snapshot,
                'snapshot_sha256': digest(snapshot), 'wyckoff': results['wyckoff'], 'smc': results['smc']}
    return review(data['token'], data.get('pool'))
