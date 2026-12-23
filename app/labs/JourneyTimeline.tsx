import { Photo } from '@/components/site/photo';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { timelineItems } from './data';

/** The eight-week roadmap: one tab per milestone, the first open by default. */
export function JourneyTimeline() {
  return (
    <Tabs defaultValue={timelineItems[0].week} className="gap-8">
      <div className="-mx-(--page-margin) overflow-x-auto px-(--page-margin)">
        <TabsList
          aria-label="Programme milestones"
          variant="line"
          className="h-auto w-full min-w-max justify-start gap-x-6 border-b p-0 group-data-horizontal/tabs:h-auto"
        >
          {timelineItems.map((item) => (
            <TabsTrigger
              key={item.week}
              value={item.week}
              className="h-auto flex-none flex-col items-start gap-0.5 px-0 py-2"
            >
              <span className="tabular-nums">{item.week}</span>
              <span className="text-muted-foreground">{item.tag}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {timelineItems.map((item) => (
        <TabsContent key={item.week} value={item.week}>
          <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            <Photo
              src={item.image}
              alt={item.title}
              sizes="(max-width: 768px) 100vw, 700px"
              className="aspect-4/3"
            />
            <div className="flex flex-col gap-4 md:pt-2">
              <p className="text-label-14 text-muted-foreground tabular-nums">
                {item.week} · {item.tag}
              </p>
              <h3 className="text-display-24 text-foreground md:text-display-32">{item.title}</h3>
              <p className="text-copy-16 text-muted-foreground md:text-copy-18">{item.desc}</p>
              <div className="mt-2 flex flex-col gap-3 border-t pt-6">
                <p className="text-label-13 text-muted-foreground">What happens</p>
                <ul className="flex flex-col gap-2">
                  {item.details.map((detail) => (
                    <li key={detail} className="text-copy-16 text-foreground">
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
