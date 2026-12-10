import { Box, type BoxProps, Flex, Heading, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";

type PanelProps = Omit<BoxProps, "title"> & {
  title?: string;
  description?: string;
  /** Controls shown on the right of the panel header. */
  action?: ReactNode;
};

/** The card every dashboard section sits in. */
export const Panel = ({ title, description, action, children, ...rest }: PanelProps) => (
  <Box
    as="section"
    bg="surface"
    borderWidth="1px"
    borderColor="line"
    borderRadius="2xl"
    boxShadow="card"
    p={{ base: 4, md: 6 }}
    {...rest}
  >
    {(title || action) && (
      <Flex justify="space-between" align={{ base: "flex-start", sm: "center" }} gap={3} mb={5} wrap="wrap">
        <Box>
          {title && (
            <Heading as="h2" fontSize="md" fontWeight={650} letterSpacing="-0.01em">
              {title}
            </Heading>
          )}
          {description && (
            <Text fontSize="sm" color="muted" mt={0.5}>
              {description}
            </Text>
          )}
        </Box>
        {action}
      </Flex>
    )}
    {children}
  </Box>
);
