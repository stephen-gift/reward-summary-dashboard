import { Box, HStack, Text } from "@chakra-ui/react";
import { categoryColor } from "@/utils/rewards";

export const CategoryTag = ({ category }: { category: string }) => (
  <HStack spacing={1.5} px={2} py={0.5} borderRadius="full" bg="surface.subtle" display="inline-flex">
    <Box w={2} h={2} borderRadius="full" bg={categoryColor(category)} />
    <Text fontSize="xs" fontWeight={550}>
      {category}
    </Text>
  </HStack>
);
