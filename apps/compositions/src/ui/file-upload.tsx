"use client"

import type { ButtonProps, RecipeProps } from "@iodis-ui/react"
import {
  Button,
  Icon,
  IconButton,
  FileUpload as IodisFileUpload,
  Span,
  Text,
  useFileUploadContext,
  useRecipe,
} from "@iodis-ui/react"
import * as React from "react"
import { LuFile, LuUpload, LuX } from "react-icons/lu"

export interface FileUploadRootProps extends IodisFileUpload.RootProps {
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
}

export const FileUploadRoot = React.forwardRef<
  HTMLInputElement,
  FileUploadRootProps
>(function FileUploadRoot(props, ref) {
  const { children, inputProps, ...rest } = props
  return (
    <IodisFileUpload.Root {...rest}>
      <IodisFileUpload.HiddenInput ref={ref} {...inputProps} />
      {children}
    </IodisFileUpload.Root>
  )
})

export interface FileUploadDropzoneProps extends IodisFileUpload.DropzoneProps {
  label: React.ReactNode
  description?: React.ReactNode
}

export const FileUploadDropzone = React.forwardRef<
  HTMLInputElement,
  FileUploadDropzoneProps
>(function FileUploadDropzone(props, ref) {
  const { children, label, description, ...rest } = props
  return (
    <IodisFileUpload.Dropzone ref={ref} {...rest}>
      <Icon fontSize="xl" color="fg.muted">
        <LuUpload />
      </Icon>
      <IodisFileUpload.DropzoneContent>
        <div>{label}</div>
        {description && <Text color="fg.muted">{description}</Text>}
      </IodisFileUpload.DropzoneContent>
      {children}
    </IodisFileUpload.Dropzone>
  )
})

interface VisibilityProps {
  showSize?: boolean
  clearable?: boolean
}

interface FileUploadItemProps extends VisibilityProps {
  file: File
}

const FileUploadItem = React.forwardRef<HTMLLIElement, FileUploadItemProps>(
  function FileUploadItem(props, ref) {
    const { file, showSize, clearable } = props
    return (
      <IodisFileUpload.Item file={file} ref={ref}>
        <IodisFileUpload.ItemPreview asChild>
          <Icon fontSize="lg" color="fg.muted">
            <LuFile />
          </Icon>
        </IodisFileUpload.ItemPreview>

        {showSize ? (
          <IodisFileUpload.ItemContent>
            <IodisFileUpload.ItemName />
            <IodisFileUpload.ItemSizeText />
          </IodisFileUpload.ItemContent>
        ) : (
          <IodisFileUpload.ItemName flex="1" />
        )}

        {clearable && (
          <IodisFileUpload.ItemDeleteTrigger asChild>
            <IconButton variant="ghost" color="fg.muted" size="xs">
              <LuX />
            </IconButton>
          </IodisFileUpload.ItemDeleteTrigger>
        )}
      </IodisFileUpload.Item>
    )
  },
)

interface FileUploadListProps
  extends VisibilityProps, IodisFileUpload.ItemGroupProps {
  files?: File[]
}

export const FileUploadList = React.forwardRef<
  HTMLUListElement,
  FileUploadListProps
>(function FileUploadList(props, ref) {
  const { showSize, clearable, files, ...rest } = props

  const fileUpload = useFileUploadContext()
  const acceptedFiles = files ?? fileUpload.acceptedFiles

  if (acceptedFiles.length === 0) return null

  return (
    <IodisFileUpload.ItemGroup ref={ref} {...rest}>
      {acceptedFiles.map((file) => (
        <FileUploadItem
          key={file.name}
          file={file}
          showSize={showSize}
          clearable={clearable}
        />
      ))}
    </IodisFileUpload.ItemGroup>
  )
})

type Assign<T, U> = Omit<T, keyof U> & U

interface FileInputProps extends Assign<ButtonProps, RecipeProps<"input">> {
  placeholder?: React.ReactNode
}

export const FileInput = React.forwardRef<HTMLButtonElement, FileInputProps>(
  function FileInput(props, ref) {
    const inputRecipe = useRecipe({ key: "input" })
    const [recipeProps, restProps] = inputRecipe.splitVariantProps(props)
    const { placeholder = "Select file(s)", ...rest } = restProps
    return (
      <IodisFileUpload.Trigger asChild>
        <Button
          unstyled
          py="0"
          ref={ref}
          {...rest}
          css={[inputRecipe(recipeProps), props.css]}
        >
          <IodisFileUpload.Context>
            {({ acceptedFiles }) => {
              if (acceptedFiles.length === 1) {
                return <span>{acceptedFiles[0].name}</span>
              }
              if (acceptedFiles.length > 1) {
                return <span>{acceptedFiles.length} files</span>
              }
              return <Span color="fg.subtle">{placeholder}</Span>
            }}
          </IodisFileUpload.Context>
        </Button>
      </IodisFileUpload.Trigger>
    )
  },
)

export const FileUploadLabel = IodisFileUpload.Label
export const FileUploadClearTrigger = IodisFileUpload.ClearTrigger
export const FileUploadTrigger = IodisFileUpload.Trigger
