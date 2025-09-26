import { ClassName, EmptyProps } from "@/types";

type CustomColumnMeta = {
  className?: ClassName;
}
declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> extends CustomColumnMeta {}
}

import type { ColumnSort, Row, RowData, Table as TanstackTable } from "@tanstack/react-table";

declare module "@tanstack/react-table" {
    interface ColumnMeta<TData extends RowData, TValue> {
      label?: string;
      placeholder?: string;
      options?: Option[];
      range?: [number, number];
      unit?: string;
      icon?: React.FC<React.SVGProps<SVGSVGElement>>;
      className?: ClassName;
    }
  }
  
  export interface Option {
    label: string;
    value: string;
    count?: number;
    icon?: React.FC<React.SVGProps<SVGSVGElement>>;
  }
  
  export interface ExtendedColumnSort<TData> extends Omit<ColumnSort, "id"> {
    id: Extract<keyof TData, string>;
  }
  
  export interface DataTableRowAction<TData> {
    row: Row<TData>;
    variant: "update" | "delete";
  }
  

export interface DataTableProps<TData> extends EmptyProps<"div"> {
  table: TanstackTable<TData>;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  fetchNextPage?: () => void;
  height?: string;
}
