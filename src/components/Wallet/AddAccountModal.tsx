"use client";

import {
  Button,
  Flex,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  Icon,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { BANKS, lookUpAccountName } from "@/data/banks";
import { type BankAccount, useAppStore } from "../../../store";

/** Add a payout account. The account name is looked up once the number is complete. */
const AddAccountModal = ({ isOpen, onClose, onAdded }: { isOpen: boolean; onClose: () => void; onAdded: (a: BankAccount) => void }) => {
  const addAccount = useAppStore((s) => s.addAccount);
  const [bank, setBank] = useState("");
  const [number, setNumber] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setBank("");
      setNumber("");
      setName(null);
      setNotFound(false);
    }
  }, [isOpen]);

  // Look the name up once there's a bank and 10 digits, as banking apps do.
  useEffect(() => {
    setName(null);
    setNotFound(false);
    if (!bank || number.length !== 10) return;
    let live = true;
    setLooking(true);
    lookUpAccountName(number).then((result) => {
      if (!live) return;
      setLooking(false);
      if (result) setName(result);
      else setNotFound(true);
    });
    return () => {
      live = false;
      setLooking(false);
    };
  }, [bank, number]);

  const save = () => {
    if (!name) return;
    const account = { id: `acct-${Date.now().toString(36)}`, bankName: bank, accountNumber: number, accountName: name };
    addAccount(account);
    onAdded(account);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent mx={4}>
        <ModalHeader fontSize="lg">Add a bank account</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl mb={4}>
            <FormLabel htmlFor="bank">Bank</FormLabel>
            <Select id="bank" placeholder="Choose your bank" value={bank} onChange={(e) => setBank(e.target.value)}>
              {BANKS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </Select>
          </FormControl>
          <FormControl isInvalid={notFound}>
            <FormLabel htmlFor="acct-number">Account number</FormLabel>
            <Input
              id="acct-number"
              inputMode="numeric"
              placeholder="10 digits"
              value={number}
              onChange={(e) => setNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
              letterSpacing="0.06em"
            />
            {notFound ? (
              <FormErrorMessage>We couldn&apos;t find that account. Check the number and bank.</FormErrorMessage>
            ) : (
              <FormHelperText color="muted">Demo: any 10 digits work, except ones starting with 000.</FormHelperText>
            )}
          </FormControl>

          {looking && (
            <Flex align="center" gap={2} mt={4} fontSize="sm" color="muted" role="status">
              <Spinner size="sm" /> Checking the account name…
            </Flex>
          )}
          {name && (
            <Flex align="center" gap={2} mt={4} p={3} borderRadius="lg" bg="accent.subtle" role="status">
              <Icon as={FiCheckCircle} color="accent" />
              <Text fontSize="sm" fontWeight={650}>
                {name}
              </Text>
            </Flex>
          )}
        </ModalBody>
        <ModalFooter gap={2}>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} isDisabled={!name}>
            Save account
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddAccountModal;
