import { useLocale } from '../context/LocaleContext'
import { useScrollSpy } from '../hooks/useScrollSpy'
import ScrollSection from '../components/ScrollSection'
import NavDots from '../components/NavDots'
import Chart1Hook     from '../components/charts/Chart1Hook'
import Chart2AgeDist  from '../components/charts/Chart2AgeDist'
import Chart3Boxplot  from '../components/charts/Chart3Boxplot'
import Chart4Category from '../components/charts/Chart4Category'
import Chart5Scatter  from '../components/charts/Chart5Scatter'
import Chart6Ranking  from '../components/charts/Chart6Ranking'

const SECTION_IDS = ['section-1','section-2','section-3','section-4','section-5','section-6']

export default function Home() {
  const { t } = useLocale()
  const activeId = useScrollSpy(SECTION_IDS)
  const sections = SECTION_IDS.map((id, i) => ({ id, ...t.sections[i] }))

  return (
    <>
      <NavDots sections={sections} activeId={activeId} />

      <ScrollSection id="section-1" subtitle={t.sections[0].subtitle}>
        {(visible) => <Chart1Hook visible={visible} />}
      </ScrollSection>

      <ScrollSection id="section-2" subtitle={t.sections[1].subtitle}>
        {(visible) => <Chart2AgeDist visible={visible} />}
      </ScrollSection>

      <ScrollSection id="section-3" subtitle={t.sections[2].subtitle}>
        {(visible) => <Chart3Boxplot visible={visible} />}
      </ScrollSection>

      <ScrollSection id="section-4" subtitle={t.sections[3].subtitle}>
        {(visible) => <Chart4Category visible={visible} />}
      </ScrollSection>

      <ScrollSection id="section-5" subtitle={t.sections[4].subtitle}>
        {(visible) => <Chart5Scatter visible={visible} />}
      </ScrollSection>

      <ScrollSection id="section-6" subtitle={t.sections[5].subtitle}>
        {(visible) => <Chart6Ranking visible={visible} />}
      </ScrollSection>
    </>
  )
}
