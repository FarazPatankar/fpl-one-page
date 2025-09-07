import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { teams } from "@/lib/data/teams";
import { useQuery } from "@tanstack/react-query";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import dayjs from "dayjs";
import {
  type Fixture as FixtureType,
  getBootstrapStatic,
  getEventFixtures,
} from "fantasy-premier-league-api";

const fixturesData = createServerFn().handler(async () => {
  const bootstrap = await getBootstrapStatic();
  const nextEvent = bootstrap.events.find((event) => event.is_next);
  if (nextEvent == null) {
    throw new Error("No next event found");
  }

  const fixtures = await getEventFixtures({ event: nextEvent.id });

  return { fixtures, gameweek: nextEvent.name };
});

const Fixture = ({ fixture }: { fixture: FixtureType }) => {
  const homeTeam = teams.find((team) => team.id === fixture.team_h);
  const awayTeam = teams.find((team) => team.id === fixture.team_a);

  const time = dayjs(fixture.kickoff_time).format("HH:mm");

  if (homeTeam == null || awayTeam == null) {
    return null;
  }

  return (
    <div className="flex items-center font-medium">
      <span className="flex-1 justify-end">{homeTeam.name}</span>
      <span className="text-center flex-1">{time}</span>
      <span className="flex-1 justify-start">{awayTeam.name}</span>
    </div>
  );
};

export const Fixtures = () => {
  const getFixturesData = useServerFn(fixturesData);

  const fixturesDataQuery = useQuery({
    queryKey: ["fixturesData"],
    queryFn: getFixturesData,
  });

  if (fixturesDataQuery.isLoading) {
    return <Skeleton className="col-span-2 h-[140px]" />;
  }

  if (fixturesDataQuery.isError || fixturesDataQuery.data == null) {
    return <div>Error</div>;
  }

  const { fixtures, gameweek } = fixturesDataQuery.data;

  const groupedFixtures = fixtures.reduce(
    (acc, fixture) => {
      const kickoffTime = dayjs(fixture.kickoff_time);
      const day = kickoffTime.format("ddd DD MMM");
      if (!acc[day]) {
        acc[day] = [];
      }
      acc[day].push(fixture);
      return acc;
    },
    {} as Record<string, typeof fixtures>,
  );

  console.log(groupedFixtures);

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>
          <span role="img" aria-label="football">
            ⚽
          </span>{" "}
          Fixtures
        </CardTitle>
        <CardDescription>Upcoming fixtures for {gameweek}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          {Object.entries(groupedFixtures).map(([day, fixtures]) => (
            <div key={day} className="flex flex-col gap-2">
              <h3 className="font-semibold">{day}</h3>
              <div className="flex flex-col gap-2">
                {fixtures.map((fixture) => (
                  <Fixture key={fixture.id} fixture={fixture} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
