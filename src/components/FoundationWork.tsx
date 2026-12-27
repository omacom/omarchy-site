import { t } from '@/i18n/site'
import work from '@/data/foundation-work.json'
import { TeamClusters } from '@/components/TeamClusters'

const groups = [
  {
    id: 'staff',
    name: t('Staff'),
    description: t('Working on Omarchy full time'),
    members: work.staff,
  },
  {
    id: 'sponsorships',
    name: t('Sponsorships'),
    description: t('Funding the projects Omarchy is built on'),
    members: work.sponsorships,
  },
  {
    id: 'residents',
    name: t('Artists in Residence'),
    description: t('$2,500/month for six months'),
    members: work.residents,
  },
]

/** The faces come from the /staff/, /sponsorships/ and /air/ pages: keep them in step. */
export function FoundationWork() {
  return (
    <TeamClusters groups={groups} className="lg:grid-cols-[repeat(3,auto)]" />
  )
}
