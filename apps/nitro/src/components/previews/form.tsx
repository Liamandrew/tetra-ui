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
import { PasswordInput } from "@/components/ui/password-input";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

type FormValues = {
  email: string;
  password: string;
};

export function FormPreview() {
  const [submitted, setSubmitted] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: FormValues) => {
    setSubmitted(`Signed in as ${data.email}`);
  };

  return (
    <Stack gap="md">
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <Field {...validateField(errors, "email")}>
            <FieldLabel>Email</FieldLabel>
            <FieldControl>
              <TextInput
                onChangeText={onChange}
                placeholder="ada@example.com"
                value={value}
              />
            </FieldControl>
            <FieldDescription>We will never share your email.</FieldDescription>
            <FieldErrorMessage />
          </Field>
        )}
        rules={{
          pattern: {
            message: "Enter a valid email address",
            value: EMAIL_PATTERN,
          },
          required: "Email is required",
        }}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <Field {...validateField(errors, "password")}>
            <FieldLabel>Password</FieldLabel>
            <FieldControl>
              <PasswordInput
                onChangeText={onChange}
                placeholder="Enter password"
                value={value}
              />
            </FieldControl>
            <FieldErrorMessage />
          </Field>
        )}
        rules={{
          minLength: {
            message: "Password must be at least 6 characters",
            value: 6,
          },
          required: "Password is required",
        }}
      />

      <Button onPress={handleSubmit(onSubmit)}>
        <ButtonText>Sign in</ButtonText>
      </Button>

      {submitted ? (
        <Text className="text-success text-sm font-medium">{submitted}</Text>
      ) : null}
    </Stack>
  );
}
