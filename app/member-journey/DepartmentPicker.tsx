import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { departments } from './data';

/**
 * The five departments as tabs: pick one to see what it teaches and what its
 * members do. Rendered on the server; only the registry Tabs hydrate.
 */
export function DepartmentPicker() {
  return (
    <Tabs defaultValue={departments[0].id} className="gap-0">
      <div className="-mx-(--page-margin) overflow-x-auto px-(--page-margin) md:mx-0 md:px-0">
        <TabsList variant="line" className="w-max gap-4 md:w-full md:justify-start">
          {departments.map((dept) => {
            const Icon = dept.icon;
            return (
              <TabsTrigger key={dept.id} value={dept.id} className="flex-none px-2">
                <Icon aria-hidden="true" />
                {dept.name}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>
      {departments.map((dept) => (
        <TabsContent
          key={dept.id}
          value={dept.id}
          className="mt-4 grid-page gap-y-8 border-t pt-10 md:pt-12"
        >
          <div className="col-span-full flex flex-col gap-4 lg:col-span-6">
            <h3 className="text-display-32 text-foreground">{dept.name}</h3>
            <p className="text-copy-18 text-muted-foreground">{dept.description}</p>
          </div>
          <div className="col-span-full flex flex-col gap-4 lg:col-span-5 lg:col-start-8">
            <p className="text-label-14 text-muted-foreground">What you do</p>
            <ul className="flex flex-col border-t">
              {dept.responsibilities.map((item) => (
                <li key={item} className="border-b py-3 text-copy-16 text-foreground">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
