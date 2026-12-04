import {
  registryItemResponse,
  registryMethodNotAllowed,
} from "@/lib/registry-response";

type RouteContext = {
  params: Promise<{
    name: string;
  }>;
};

export const GET = async (_req: Request, context: RouteContext) => {
  const { name } = await context.params;
  return registryItemResponse(name);
};

export const POST = () => {
  return registryMethodNotAllowed();
};
