import { PeopleGrid } from '@/components/blocks/people-grid';
import { Photo } from '@/components/site/photo';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Board, BoardSeat } from '@/lib/memberTypes';

const toPeople = (seats: BoardSeat[]) =>
  seats.map((seat) => ({
    id: seat.id,
    name: seat.name,
    role: seat.role,
    image: seat.imageUrl,
    href: seat.linkedinUrl,
  }));

function BoardGroup({ title, seats }: { title: string; seats: BoardSeat[] }) {
  if (seats.length === 0) return null;
  return (
    <div className="flex flex-col gap-8">
      <h4 className="text-heading-20 text-foreground">{title}</h4>
      <PeopleGrid people={toPeople(seats)} />
    </div>
  );
}

/**
 * Past and present boards as tabs, the current one open. The boards are
 * fetched on the server (`getBoards`); only the registry Tabs hydrate.
 */
export function BoardsSection({ boards }: { boards: Board[] }) {
  const initial = boards.find((board) => board.current) ?? boards[0];

  return (
    <Tabs defaultValue={initial.id} className="gap-0">
      <div className="-mx-(--page-margin) overflow-x-auto px-(--page-margin) md:mx-0 md:px-0">
        <TabsList variant="line" className="w-max gap-4 md:w-full md:justify-start">
          {boards.map((board) => (
            <TabsTrigger key={board.id} value={board.id} className="flex-none px-2">
              {board.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {boards.map((board) => (
        <TabsContent key={board.id} value={board.id} className="mt-4 border-t pt-10 md:pt-12">
          <div className="flex flex-col gap-12">
            <div className="grid-page gap-y-6">
              <div className="col-span-full flex flex-col gap-3 lg:col-span-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-display-32 text-foreground">{board.name}</h3>
                  {board.current && <Badge variant="secondary">Current</Badge>}
                </div>
                <p className="text-copy-16 text-muted-foreground">
                  {board.years} · {board.executiveBoard.length + board.departmentBoard.length}{' '}
                  members
                </p>
              </div>
              <Photo
                src={board.imageUrl}
                alt={`${board.name} group photo`}
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="col-span-full aspect-[16/9] lg:col-span-7 lg:col-start-6"
              />
            </div>
            <BoardGroup title="Executive board" seats={board.executiveBoard} />
            <BoardGroup title="Department board" seats={board.departmentBoard} />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
