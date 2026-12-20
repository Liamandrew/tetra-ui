import "./global.css";
import {
  Button,
  ButtonIcon,
  ButtonText,
} from "@repo/tetra-ui/nitro/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/tetra-ui/nitro/components/card";
import {
  CheckIcon,
  ChevronRightIcon,
  MailIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
} from "@repo/tetra-ui/nitro/components/icons";
import {
  InputAddon,
  InputAddonIcon,
} from "@repo/tetra-ui/nitro/components/input";
import { Switch } from "@repo/tetra-ui/nitro/components/switch";
import { Text } from "@repo/tetra-ui/nitro/components/text";
import { TextInput } from "@repo/tetra-ui/nitro/components/text-input";
import { ScrollView, ScrollViewContent, View } from "nitro-ui-renderer";
import { useState } from "react";
import { Uniwind, useUniwind } from "uniwind";

export function App() {
  const { theme } = useUniwind();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [marketingEnabled, setMarketingEnabled] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const isDark = theme === "dark";

  const handleToggleTheme = () => {
    Uniwind.setTheme(isDark ? "light" : "dark");
  };

  const handleSubmit = () => {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    setSavedMessage(null);
    setTimeout(() => {
      setSubmitting(false);
      setSavedMessage(
        name.trim()
          ? `Saved preferences for ${name.trim()}.`
          : "Saved preferences."
      );
    }, 800);
  };

  return (
    <ScrollView className="bg-background flex-1">
      <ScrollViewContent className="pt-safe pb-safe flex flex-col gap-6 px-4 py-6">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-col gap-1">
            <Text className="text-foreground text-2xl font-bold">
              tetra-ui for NitroUI
            </Text>
            <Text className="text-muted-foreground text-sm">
              Native views, Uniwind themes, zero Expo UI.
            </Text>
          </View>

          <Button onPress={handleToggleTheme} size="icon" variant="outline">
            <ButtonIcon>{isDark ? <SunIcon /> : <MoonIcon />}</ButtonIcon>
          </Button>
        </View>

        <Card className="border-border border">
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>
              Interactive form showcasing TextInput, Switch, Icons, and Button.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <View className="flex flex-col gap-2">
              <Text className="text-foreground text-sm font-medium">
                Display Name
              </Text>
              <TextInput
                onChangeText={setName}
                placeholder="Ada Lovelace"
                value={name}
              >
                <InputAddon align="inline-start">
                  <InputAddonIcon>
                    <SearchIcon />
                  </InputAddonIcon>
                </InputAddon>
              </TextInput>
            </View>

            <View className="flex flex-col gap-2">
              <Text className="text-foreground text-sm font-medium">
                Email Address
              </Text>
              <TextInput
                onChangeText={setEmail}
                placeholder="ada@example.com"
                value={email}
              >
                <InputAddon align="inline-start">
                  <InputAddonIcon>
                    <MailIcon />
                  </InputAddonIcon>
                </InputAddon>
              </TextInput>
            </View>

            <View className="flex flex-row items-center justify-between py-1">
              <View className="flex flex-1 flex-col gap-0.5 pr-4">
                <Text className="text-foreground text-base font-medium">
                  Push Notifications
                </Text>
                <Text className="text-muted-foreground text-xs">
                  Receive activity alerts on this device.
                </Text>
              </View>
              <Switch
                onValueChange={setNotificationsEnabled}
                value={notificationsEnabled}
              />
            </View>

            <View className="flex flex-row items-center justify-between py-1">
              <View className="flex flex-1 flex-col gap-0.5 pr-4">
                <Text className="text-foreground text-base font-medium">
                  Product Updates
                </Text>
                <Text className="text-muted-foreground text-xs">
                  Occasional release notes and tips.
                </Text>
              </View>
              <Switch
                onValueChange={setMarketingEnabled}
                value={marketingEnabled}
              />
            </View>

            {savedMessage ? (
              <View className="bg-secondary flex flex-row items-center gap-2 rounded-lg px-3 py-2">
                <CheckIcon className="text-success size-4" />
                <Text className="text-secondary-foreground text-sm">
                  {savedMessage}
                </Text>
              </View>
            ) : null}
          </CardContent>

          <CardFooter className="flex flex-col gap-3">
            <Button busy={submitting} onPress={handleSubmit}>
              <ButtonText>Save Changes</ButtonText>
              <ButtonIcon>
                <ChevronRightIcon />
              </ButtonIcon>
            </Button>

            <View className="flex w-full flex-row gap-2">
              <Button
                className="flex-1"
                onPress={() => {
                  setName("");
                  setEmail("");
                  setSavedMessage(null);
                }}
                variant="outline"
              >
                <ButtonText>Reset</ButtonText>
              </Button>
              <Button
                className="flex-1"
                onPress={() => setNotificationsEnabled((prev) => !prev)}
                variant="secondary"
              >
                <ButtonIcon>
                  <PlusIcon />
                </ButtonIcon>
                <ButtonText>Toggle</ButtonText>
              </Button>
            </View>
          </CardFooter>
        </Card>
      </ScrollViewContent>
    </ScrollView>
  );
}
