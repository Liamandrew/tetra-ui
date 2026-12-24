import { Card, CardContent } from "@/components/ui/card";
import { Stack } from "@/components/ui/stack";
import {
  Stat,
  StatDescription,
  StatLabel,
  StatUnit,
  StatValue,
} from "@/components/ui/stat";

export function StatPreview() {
  return (
    <Card className="w-full">
      <CardContent>
        <Stack direction="row" gap="md">
          <Stat>
            <StatLabel>Distance</StatLabel>
            <StatValue>
              8.4 <StatUnit>km</StatUnit>
            </StatValue>
            <StatDescription>+1.2 this week</StatDescription>
          </Stat>
          <Stat>
            <StatLabel>Time</StatLabel>
            <StatValue>42:10</StatValue>
            <StatDescription>Moving time</StatDescription>
          </Stat>
          <Stat>
            <StatLabel>Pace</StatLabel>
            <StatValue>
              5:01 <StatUnit>/km</StatUnit>
            </StatValue>
            <StatDescription className="text-success">
              Personal best
            </StatDescription>
          </Stat>
        </Stack>
      </CardContent>
    </Card>
  );
}
