import { Stack as RouterStack } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { ScreenScrollView } from "@/components/screen-scroll-view";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Heading } from "@/components/ui/heading";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const films = [
  {
    title: "Northline",
    genre: "Adventure",
    duration: "1h 48m",
    scene: "peaks",
    colors: ["#ff956c", "#fff1b1", "#da4e39", "#90263d", "#331d36"],
  },
  {
    title: "Low Tide",
    genre: "Mystery",
    duration: "1h 32m",
    scene: "sea",
    colors: ["#99e2eb", "#fff7d6", "#2297b4", "#165791", "#09284a"],
  },
  {
    title: "Redwood",
    genre: "Drama",
    duration: "1h 55m",
    scene: "forest",
    colors: ["#e9da89", "#fff9d4", "#80aa70", "#287663", "#103735"],
  },
  {
    title: "Harbor Lights",
    genre: "Romance",
    duration: "1h 42m",
    scene: "sea",
    colors: ["#f6ab98", "#fff9de", "#cf636e", "#713d5e", "#271c39"],
  },
  {
    title: "After Signal",
    genre: "Sci-fi",
    duration: "2h 08m",
    scene: "peaks",
    colors: ["#9dc6ff", "#f2fffe", "#5977d9", "#2b438e", "#101739"],
  },
] as const;

type Film = (typeof films)[number];

function Poster({ film }: { film: Film }) {
  const [sky, sun, far, near, ink] = film.colors;
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 360 320"
      width="100%"
    >
      <Rect fill={sky} height="320" width="360" />
      <Circle
        cx={film.scene === "sea" ? 120 : 224}
        cy="108"
        fill={sun}
        r="63"
      />
      {film.scene === "sea" ? (
        <>
          <Path d="M0 138H360V320H0Z" fill={far} />
          <Path
            d="M54 141H180L95 146L160 150L68 156L141 160L86 165L131 170L75 179L111 172L59 168L113 160L46 156L116 150Z"
            fill={sun}
          />
          <Path d="M0 191Q62 179 139 187T360 175V320H0Z" fill={near} />
          <Path
            d="M0 235L84 208L168 212L202 186L233 180L247 128L296 101L360 69V320H0Z"
            fill={ink}
          />
        </>
      ) : (
        <>
          <Path
            d="M0 142L42 105L72 127L145 46L177 87L188 85L233 137L278 106L360 160V320H0Z"
            fill={far}
          />
          <Path d="M145 46L137 87L118 104L121 88L91 110Z" fill={sun} />
          <Path
            d="M0 112L86 178L126 155L155 171L196 148L228 155L312 87L360 74V320H0Z"
            fill={near}
          />
          <Path
            d="M0 142L47 167L86 170L148 203L212 191L262 178L360 121V320H0Z"
            fill={ink}
          />
          {film.scene === "forest" &&
            [12, 44, 92, 240, 285, 316, 350].map((x) => (
              <Path
                d="M0 0L-22 62H-13L-35 118H-23L-43 165H43L23 118H35L13 62H22Z"
                fill={ink}
                key={x}
                x={x}
                y={24 + (x % 71)}
              />
            ))}
        </>
      )}
      <Path
        d="M64 62q9 0 12 6q4-7 13-8q-9 4-13 12q-5-7-12-10M89 76q6 0 9 4q3-5 10-6q-7 4-10 9q-4-5-9-7"
        fill={ink}
      />
    </Svg>
  );
}

export default function DiscoverBlock() {
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState<string[]>([]);
  const current = films[index];
  const isSaved = saved.includes(current.title);

  return (
    <>
      <RouterStack.Screen options={{ headerTitle: "Discover" }} />
      <ScreenScrollView contentContainerClassName="gap-6 py-4">
        <Carousel
          className="h-96 w-full"
          index={index}
          inset={16}
          loop
          onIndexChange={setIndex}
        >
          <CarouselContent>
            {films.map((film) => (
              <CarouselItem key={film.title}>
                <View className="h-full overflow-hidden rounded-3xl">
                  <Poster film={film} />
                  <View className="absolute inset-x-6 bottom-6 gap-1">
                    <Text className="text-4xl font-bold tracking-tight text-white">
                      {film.title}
                    </Text>
                    <Text className="text-white">
                      {film.genre} · {film.duration}
                    </Text>
                  </View>
                </View>
              </CarouselItem>
            ))}
          </CarouselContent>
          <Stack className="items-center justify-between px-4" direction="row">
            <CarouselPrevious />
            <CarouselDots />
            <CarouselNext />
          </Stack>
        </Carousel>

        <Stack className="px-4" gap="md">
          <Button
            onPress={() =>
              setSaved(
                isSaved
                  ? saved.filter((title) => title !== current.title)
                  : [...saved, current.title]
              )
            }
            variant={isSaved ? "outline" : "default"}
          >
            <ButtonIcon>{isSaved ? <CheckIcon /> : <PlusIcon />}</ButtonIcon>
            <ButtonText>
              {isSaved ? "Remove from watchlist" : "Add to watchlist"}
            </ButtonText>
          </Button>
          {saved.length > 0 && (
            <Stack gap="sm">
              <Heading level="3">Watchlist</Heading>
              {saved.map((title) => (
                <Button
                  className="justify-start"
                  key={title}
                  onPress={() =>
                    setIndex(films.findIndex((film) => film.title === title))
                  }
                  variant="secondary"
                >
                  <ButtonText>{title}</ButtonText>
                </Button>
              ))}
            </Stack>
          )}
        </Stack>
        <Stack gap="md">
          <Heading className="px-4" level="3">
            More to explore
          </Heading>
          <Carousel
            className="h-48 w-full"
            inset={16}
            perView={2.2}
            variant="inline"
          >
            <CarouselContent>
              {films.slice(1).map((film, i) => (
                <CarouselItem key={film.title}>
                  <Pressable
                    accessibilityLabel={`Show ${film.title}`}
                    accessibilityRole="button"
                    className="h-full overflow-hidden rounded-2xl"
                    onPress={() => setIndex(i + 1)}
                  >
                    <Poster film={film} />
                    <Text className="absolute inset-x-3 bottom-3 font-semibold text-white">
                      {film.title}
                    </Text>
                  </Pressable>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </Stack>
      </ScreenScrollView>
    </>
  );
}
