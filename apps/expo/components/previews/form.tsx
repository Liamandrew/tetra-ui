import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, ButtonText } from "@/components/ui/button";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldErrorMessage,
  FieldLabel,
  validateField,
} from "@/components/ui/form";
import { Heading } from "@/components/ui/heading";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { TextareaInput } from "@/components/ui/textarea-input";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

export function FormPreview({
  disabled = false,
  invalid = false,
}: {
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [saved, setSaved] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm({
    defaultValues: { name: "", email: "", notes: "" },
  });
  if (saved) {
    return (
      <Stack className="w-full" gap="md">
        <Heading level="2">RSVP saved</Heading>
        <Text>See you at the picnic, {getValues("name").trim()}.</Text>
        <Text className="text-muted-foreground">
          Saved for this demo only. No email was sent.
        </Text>
        <Button onPress={() => setSaved(false)} variant="outline">
          <ButtonText>Edit RSVP</ButtonText>
        </Button>
      </Stack>
    );
  }
  return (
    <Stack className="w-full" gap="xl">
      <Stack gap="xs">
        <Heading level="2">Design picnic</Heading>
        <Text className="text-muted-foreground">
          Saturday, 12:30 pm · Botanic Gardens
        </Text>
      </Stack>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field disabled={disabled} {...validateField(errors, "name")}>
            <FieldLabel>Name</FieldLabel>
            <FieldControl>
              <TextInput
                accessibilityLabel="Name"
                autoCapitalize="words"
                onChangeText={field.onChange}
                placeholder="Alex Rivera"
                value={field.value}
              />
            </FieldControl>
            <FieldErrorMessage />
          </Field>
        )}
        rules={{
          validate: (value) => value.trim().length > 0 || "Enter your name",
        }}
      />
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <Field
            disabled={disabled}
            {...(invalid
              ? { invalid: true, errorMessage: "Enter a valid email address" }
              : validateField(errors, "email"))}
          >
            <FieldLabel>Email</FieldLabel>
            <FieldControl>
              <TextInput
                accessibilityLabel="Email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                onChangeText={field.onChange}
                placeholder="alex@example.com"
                value={field.value}
              />
            </FieldControl>
            <FieldDescription>
              We’ll use this for event updates.
            </FieldDescription>
            <FieldErrorMessage />
          </Field>
        )}
        rules={{
          pattern: {
            value: emailPattern,
            message: "Enter a valid email address",
          },
          required: "Enter your email address",
        }}
      />
      <Controller
        control={control}
        name="notes"
        render={({ field }) => (
          <Field disabled={disabled}>
            <FieldLabel>Dietary needs (optional)</FieldLabel>
            <FieldControl>
              <TextareaInput
                accessibilityLabel="Dietary needs"
                maxLength={160}
                onChangeText={field.onChange}
                placeholder="Allergies or preferences"
                value={field.value}
              />
            </FieldControl>
            <FieldDescription>{field.value.length} / 160</FieldDescription>
          </Field>
        )}
      />
      <Button
        disabled={disabled || invalid}
        onPress={() => handleSubmit(() => setSaved(true))()}
      >
        <ButtonText>Save RSVP</ButtonText>
      </Button>
    </Stack>
  );
}
