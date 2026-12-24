import { useState } from "react";
import {
  BarChart,
  ChartBars,
  ChartContent,
  ChartDots,
  ChartGrid,
  ChartLine,
  ChartPlot,
  ChartXAxis,
  ChartYAxis,
  LineChart,
} from "@/components/ui/chart";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const SLEEP_SCORES = [
  { label: "1 Dec", value: 62 },
  { label: "4 Dec", value: 71 },
  { label: "7 Dec", value: 58 },
  { label: "10 Dec", value: 74 },
  { label: "13 Dec", value: 80 },
  { label: "16 Dec", value: 77 },
  { label: "19 Dec", value: 88 },
];

const WEEKLY_RUNS = [
  { label: "Mon", value: 4 },
  { label: "Tue", value: 0 },
  { label: "Wed", value: 7 },
  { label: "Thu", value: 5 },
  { label: "Fri", value: 0 },
  { label: "Sat", value: 12 },
  { label: "Sun", value: 9 },
];

export function ChartPreview() {
  const [score, setScore] = useState(SLEEP_SCORES.length - 1);
  const [run, setRun] = useState(5);
  return (
    <Stack className="w-full gap-10">
      <Stack gap="lg">
        <Stack className="items-baseline justify-between" direction="row">
          <Text className="text-lg font-semibold">Sleep score</Text>
          <Text className="text-muted-foreground text-sm tabular-nums">
            {SLEEP_SCORES[score].value} on {SLEEP_SCORES[score].label}
          </Text>
        </Stack>
        <LineChart
          data={SLEEP_SCORES}
          max={100}
          onSelect={setScore}
          selectedIndex={score}
        >
          <ChartYAxis />
          <ChartContent>
            <ChartPlot accessibilityLabel="Sleep score">
              <ChartGrid />
              <ChartLine />
              <ChartDots />
            </ChartPlot>
            <ChartXAxis />
          </ChartContent>
        </LineChart>
      </Stack>
      <Stack gap="lg">
        <Stack className="items-baseline justify-between" direction="row">
          <Text className="text-lg font-semibold">This week</Text>
          <Text className="text-muted-foreground text-sm tabular-nums">
            {WEEKLY_RUNS[run].value} km on {WEEKLY_RUNS[run].label}
          </Text>
        </Stack>
        <BarChart data={WEEKLY_RUNS} onSelect={setRun} selectedIndex={run}>
          <ChartYAxis />
          <ChartContent>
            <ChartPlot accessibilityLabel="Kilometres this week">
              <ChartGrid />
              <ChartBars />
            </ChartPlot>
            <ChartXAxis />
          </ChartContent>
        </BarChart>
      </Stack>
    </Stack>
  );
}
