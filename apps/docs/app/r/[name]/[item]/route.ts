import { apiErrorCodes, jsonErrorResponse } from "@/lib/api-error";
import { isRegistryBase } from "@/lib/registry-bases";
import {
  registryItemResponse,
  registryMethodNotAllowed,
} from "@/lib/registry-response";

type RouteContext = {
  params: Promise<{
    item: string;
    name: string;
  }>;
};

export const GET = async (_req: Request, context: RouteContext) => {
  const { item, name: base } = await context.params;
  if (!isRegistryBase(base)) {
    return jsonErrorResponse(
      404,
      apiErrorCodes.notFound,
      `No tetra-ui registry base named '${base}'.`,
      "Use the react-native base, listed at /r/react-native/registry.json."
    );
  }

  return registryItemResponse(item, base);
};

export const POST = () => {
  return registryMethodNotAllowed();
};
