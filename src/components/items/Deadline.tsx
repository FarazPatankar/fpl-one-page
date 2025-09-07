import { useQuery } from "@tanstack/react-query";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import dayjs from "dayjs";
import { getBootstrapStatic } from "fantasy-premier-league-api";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const deadlineData = createServerFn().handler(async () => {
  const bootstrap = await getBootstrapStatic();

  const nextEvent = bootstrap.events.find((event) => event.is_next);
  if (nextEvent == null) {
    throw new Error("No next event found");
  }

  return {
    gameweek: nextEvent.name,
    deadline: nextEvent.deadline_time,
  };
});

export const Deadline = () => {
  const getDeadlineData = useServerFn(deadlineData);

  const deadlineDataQuery = useQuery({
    queryKey: ["deadlineData"],
    queryFn: getDeadlineData,
  });

  if (deadlineDataQuery.isLoading) {
    return <Skeleton className="col-span-1 h-[140px]" />;
  }

  if (deadlineDataQuery.isError || deadlineDataQuery.data == null) {
    return <div>Error</div>;
  }

  const { gameweek, deadline } = deadlineDataQuery.data;

  return (
    <Card className="col-span-1 max-h-max">
      <CardHeader>
        <CardTitle>
          <span role="img" aria-label="clock">
            ⏰
          </span>{" "}
          Deadline
        </CardTitle>
        <CardDescription>{gameweek}</CardDescription>
      </CardHeader>
      <CardContent>
        <p>{dayjs(deadline).format("ddd DD MMM [at] hh:mm A")}</p>
      </CardContent>
    </Card>
  );
};
