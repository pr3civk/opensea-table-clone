"use client";

import { getCommonPinningStyles } from "@/lib/data";
import { flexRender } from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Loader } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { DataTableProps } from "./types";

export function DataTable<TData>(props: DataTableProps<TData>) {
  const { table, hasNextPage, isFetchingNextPage, fetchNextPage, height = '400px' } = props;
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);

  // Setup virtualization for rows
  const { rows } = table.getRowModel();
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 45, // estimate row height
    overscan: 5,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();
  const itemsLength = rows.length;

  useEffect(() => {
    const itemToStartFetching = virtualRows[virtualRows.length - 1];
    if (!hasNextPage || isFetchingNextPage || !itemToStartFetching) {
      return;
    }

    if (itemToStartFetching.index >= rows.length - 5) {
      fetchNextPage?.();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, itemsLength, virtualRows]);

  const lastXRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);

  const handleScroll = useCallback(
    (
      e: React.UIEvent<HTMLDivElement>,
      ref: React.RefObject<HTMLDivElement | null>
    ) => {
      const x = (e.currentTarget as HTMLDivElement).scrollLeft;
      if (x === lastXRef.current) return;
  
      lastXRef.current = x;
  
      if (ref.current) {
        animationFrameRef.current = requestAnimationFrame(() => {
          ref.current!.scrollLeft = x;
        });
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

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
                        "relative font-semibold whitespace-nowrap  flex items-center shrink-0 h-full justify-start text-text-secondary font-mono uppercase grow overflow-visible",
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
              height: height ,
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
                            "py-2 relative font-semibold whitespace-nowrap flex items-center shrink-0 h-full justify-start text-text-secondary font-mono uppercase grow overflow-visible",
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
        {isFetchingNextPage && (
          <div className="flex items-center justify-center p-2">
            <Loader className="size-5 animate-spin" />
          </div>
        )}
      </div>

      <div className="flex-1 text-sm text-muted-foreground">
        {table.getSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} rows selected
      </div>
    </>
  );
}
