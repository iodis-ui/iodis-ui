"use client"

import type { Assign } from "@ark-ui/react"
import {
  Presence as ArkPresence,
  type PresenceProps as ArkPresenceProps,
} from "@ark-ui/react/presence"
import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface PresenceProps extends Assign<
  HTMLIodisProps<"div">,
  ArkPresenceProps
> {}

export const Presence = iodis(ArkPresence)
