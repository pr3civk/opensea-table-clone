"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { createUser, getCommonPinningStyles, User } from "@/lib/data";
import {
  createColumnHelper,
  flexRender,
  getSortedRowModel,
  SortingState,
} from "@tanstack/react-table";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";

import { ModeToggle } from "@/components/theme-mode-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Loader, MoreVertical } from "lucide-react";
import { HTMLProps, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useDeviceDetection } from "@/hooks/use-device";
import { DataTableProps } from "@/components/table/types";
import { DataTable } from "@/components/table/data-table";

export type ClassName = HTMLProps<HTMLElement>["className"];

interface CustomColumnMeta {
  className?: ClassName;
}

// Extend ColumnMeta type
declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> extends CustomColumnMeta {}
}

const columnHelper = createColumnHelper<User>();

const columns = [
  columnHelper.display({
    id: "action",
    header: ({ table }) => (
      <Checkbox
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="mt-1.25"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    meta: {
      className: "w-10 pl-2",
    },
  }),
  columnHelper.accessor("firstName", {
    header: (info) => info.column.id,
    cell: (info) => (
      <div className="truncate w-full max-w-[100px] md:max-w-[150px] lg:max-w-[175px]">
        {info.getValue()}
      </div>
    ),
    meta: {
      className:
        "flex items-center shrink-0 h-full justify-start text-text-secondary font-mono uppercase text-xs grow overflow-visible w-[100px] md:w-[130px] lg:w-[160px]",
    },
  }),
  columnHelper.accessor("lastName", {
    header: (info) => info.column.id,
    cell: (info) => (
      <div className="truncate w-full max-w-[100px] md:max-w-[150px] lg:max-w-[175px]">
        {info.getValue()}
      </div>
    ),
    meta: {
      className:
        "flex items-center shrink-0 h-full justify-start text-text-secondary font-mono uppercase text-xs grow overflow-visible w-[150px] md:w-[200px] lg:w-[250px]",
    },
  }),
  columnHelper.accessor("email", {
    header: (info) => info.column.id,
    cell: (info) => (
      <div className="truncate w-[125px] md:w-[180px] lg:w-[225px]">
        {info.getValue()}
      </div>
    ),
    meta: {
      className:
        "flex items-center shrink-0 h-full justify-start text-text-secondary font-mono uppercase text-xs grow overflow-visible w-[100px] md:w-[130px] lg:w-[160px]",
    },
  }),
  columnHelper.accessor("age", {
    header: (info) => info.column.id,
    cell: (info) => info.getValue(),
    meta: {
      className:
        "flex items-center shrink-0 h-full justify-center text-text-secondary font-mono uppercase text-xs grow overflow-visible w-[50px] md:w-[70px] lg:w-[100px]",
    },
  }),
  columnHelper.accessor("comments", {
    header: (info) => info.column.id,
    cell: (info) => (
      <div className="truncate w-[125px] md:w-[180px] lg:w-[225px]">
        {info.getValue()}
      </div>
    ),
    meta: {
      className:
        "flex items-center shrink-0 h-full justify-start text-text-secondary font-mono uppercase text-xs grow overflow-visible w-[175px] md:w-[225px] lg:w-[275px]",
    },
  }),
  columnHelper.display({
    id: "more",
    header: () => <span className="invisible">action</span>,
    cell: () => {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="size-8">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className=""
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DropdownMenuLabel className="">Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="">Copy</DropdownMenuItem>
            <DropdownMenuItem>Paste</DropdownMenuItem>
            <DropdownMenuItem>Cut</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
    enableSorting: false,
    enableHiding: false,
    meta: {
      className: "w-8",
    },
  }),
];

export default function Home() {
  const { data, isFetchingNextPage, fetchNextPage, hasNextPage } = useInfiniteQuery ({
    queryKey: ["users"],
    queryFn: ({ pageParam = 1 }: { pageParam: number }) => {
      return fetch(`/api/users?page=${Number(pageParam)}&limit=50`).then((res) => res.json());
    },
    getNextPageParam: (lastPage) => lastPage.page + 1,
    initialPageParam: 1,
    placeholderData: keepPreviousData,
  });

  const [rowSelection, setRowSelection] = useState({});
  const [sorting, setSorting] = useState<SortingState>([]);


  const table = useReactTable<User>({
    data: useMemo(() => data?.pages.flatMap((page) => page.users) || [], [data]),
    columns: useMemo(() => columns, []),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    enableColumnPinning: true,
    state: {
      rowSelection,
      sorting,
      columnPinning: {
        left: ["firstName"],
      },
    },
  });

  
  return (
    <>
      <ModeToggle />
      <DataTable table={table} hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
    </>
  );
}


