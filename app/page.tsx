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
import { MoreVertical } from "lucide-react";
import { HTMLProps, useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";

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
    header: (info) => <span className="invisible">action</span>,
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
  return (
    <>
      <ModeToggle />
      <DataTable />
    </>
  );
}

function DataTable() {
  const [rowSelection, setRowSelection] = useState({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowData] = useState(() => [...createUser(10000)]);

  const tableContainerRef = useRef<HTMLDivElement>(null);
  const isSyncingRef = useRef(false);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);

  const table = useReactTable<User>({
    data: rowData,
    columns,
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

  // Setup virtualization for rows
  const { rows } = table.getRowModel();
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 45, // estimate row height
    overscan: 10,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();

  const handleScroll = useCallback(
    (
      e: React.UIEvent<HTMLDivElement>,
      ref: React.RefObject<HTMLDivElement | null>
    ) => {
      if (isSyncingRef.current) return;
      isSyncingRef.current = true;
      const x = (e.currentTarget as HTMLDivElement).scrollLeft;
      if (ref.current) {
        ref.current.scrollLeft = x;
      }
      Promise.resolve().then(() => {
        isSyncingRef.current = false;
      });
    },
    []
  );

  return (
    <>
      <div className="border border-border rounded-sm overflow-hidden mx-auto w-full max-w-none">
        <div className="flex flex-col w-full">
          {/* Header Table */}
          <Table
            renderAsDivs
            ref={headerScrollRef}
            className="sticky top-0 bg-background z-10 scrollbar-stable overflow-x-auto"
            onScroll={(e) => handleScroll(e, bodyScrollRef)}
          >
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="flex w-full items-center"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.column.id}
                      colSpan={header.colSpan}
                      className={cn(
                        "relative font-semibold grow whitespace-nowrap shrink-0 h-full",
                        header.column.columnDef.meta?.className
                      )}
                      style={{
                        ...getCommonPinningStyles({ column: header.column }),
                      }}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
          </Table>

          {/* Body Table - Virtualized scrolling container */}
          <div
            ref={(el) => {
              tableContainerRef.current = el;
              bodyScrollRef.current = el;
            }}
            className="overflow-auto scrollbar-stable"
            onScroll={(e) => handleScroll(e, headerScrollRef)}
            style={{
              height: `1000px`,
            }}
          >
            <Table
              renderAsDivs
              className="overflow-visible"
              ref={bodyScrollRef}
              onScroll={(e) => handleScroll(e, headerScrollRef)}
            >
              <TableBody
                className="w-full relative"
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                }}
              >
                {virtualRows.map((virtualItem) => {
                  const row = rows[virtualItem.index];
                  return (
                    <TableRow
                      key={virtualItem.key}
                      className="absolute top-0 left-0 flex w-full items-center"
                      data-state={row.getIsSelected() && "selected"}
                      style={{
                        height: `${virtualItem.size}px`,
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            cell.column.columnDef.meta?.className,
                            "py-2 grow whitespace-nowrap shrink-0"
                          )}
                          style={{
                            ...getCommonPinningStyles({ column: cell.column }),
                          }}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <div className="flex-1 text-sm text-muted-foreground">
        {table.getSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} rows selected
      </div>
    </>
  );
}
