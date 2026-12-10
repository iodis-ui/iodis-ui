"use client"

import {
  type FocusTrapBaseProps,
  FocusTrap as FocusTrapPrimitive,
} from "@ark-ui/react/focus-trap"
import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface FocusTrapProps
  extends HTMLIodisProps<"div">, FocusTrapBaseProps {}

export const FocusTrap = iodis(FocusTrapPrimitive)
