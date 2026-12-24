import { useState } from "react";
import {
  MediaScrubber,
  MediaScrubberBuffer,
  MediaScrubberMarker,
  MediaScrubberRange,
  MediaScrubberThumb,
  MediaScrubberTooltip,
  MediaScrubberTrack,
} from "@/components/ui/media-scrubber";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const DURATION = 190;

const CHAPTERS = [
  { title: "Intro", value: 0 },
  { title: "First verse", value: 38 },
  { title: "Chorus", value: 84 },
  { title: "Bridge", value: 131 },
];

const clockTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function MediaScrubberPreview() {
  const [time, setTime] = useState(52);
  const chapter = CHAPTERS.findLastIndex(({ value }) => value <= time);
  return (
    <Stack className="w-full">
      <MediaScrubber
        accessibilityLabel="Playback position"
        accessibilityValueText={`${clockTime(time)} of ${clockTime(DURATION)}`}
        max={DURATION}
        onScrub={setTime}
        value={time}
      >
        <MediaScrubberTrack>
          <MediaScrubberBuffer value={150} />
          <MediaScrubberRange />
        </MediaScrubberTrack>
        {CHAPTERS.slice(1).map(({ title, value }, index) => (
          <MediaScrubberMarker
            highlighted={index + 1 === chapter}
            key={title}
            value={value}
          />
        ))}
        <MediaScrubberThumb />
        <MediaScrubberTooltip>{clockTime}</MediaScrubberTooltip>
      </MediaScrubber>
      <Stack className="justify-between" direction="row">
        <Text className="text-sm font-semibold">{CHAPTERS[chapter].title}</Text>
        <Text className="text-muted-foreground text-sm tabular-nums">
          {clockTime(time)} / {clockTime(DURATION)}
        </Text>
      </Stack>
    </Stack>
  );
}
