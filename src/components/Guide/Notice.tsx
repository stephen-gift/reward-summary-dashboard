import { Box, Flex, Icon, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { FiInfo } from "react-icons/fi";

/** An inline message with an optional action, e.g. "You need ₦1,000 to cash out". */
export const Notice = ({
  title,
  children,
  action,
  icon = FiInfo,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  icon?: IconType;
}) => (
  <Flex
    role="status"
    gap={3}
    p={4}
    borderRadius="xl"
    bg="accent.subtle"
    borderWidth="1px"
    borderColor="line"
    align={{ base: "flex-start", sm: "center" }}
    direction={{ base: "column", sm: "row" }}
  >
    <Flex gap={3} flex={1} align="flex-start">
      <Icon as={icon} color="accent" boxSize="18px" mt={0.5} flexShrink={0} />
      <Box>
        <Text fontSize="sm" fontWeight={650}>
          {title}
        </Text>
        {children && (
          <Text fontSize="sm" color="muted" mt={0.5}>
            {children}
          </Text>
        )}
      </Box>
    </Flex>
    {action}
  </Flex>
);
