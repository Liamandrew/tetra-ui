import { Card, CardContent } from "@/components/ui/card";
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton";
import { Stack } from "@/components/ui/stack";

export function SkeletonPreview() {
  return (
    <Card className="border-border border">
      <CardContent>
        <SkeletonGroup>
          <Stack className="items-center" direction="row" gap="md">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <Stack className="flex-1" gap="xs">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </Stack>
          </Stack>
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-4 w-5/6" />
        </SkeletonGroup>
      </CardContent>
    </Card>
  );
}
