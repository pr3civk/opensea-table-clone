"use client"; // 👈 declares SSR Client Component

import * as React from "react";
import { createContext } from "react";
import { cn } from "@/lib/utils";

const TableContext = createContext<{ renderAsDivs?: boolean }>(null!);

function useTableContext() {
  return React.useContext(TableContext);
}

const Table = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLTableElement> & { renderAsDivs?: boolean }>(
  ({ className, renderAsDivs = true, onScroll, ...props }, ref) => {
    const Component = renderAsDivs ? "div" : "table";

    return (
      <TableContext.Provider value={{ renderAsDivs }}>
        <div
          className={cn("relative overflow-hidden border border-neutral-950", className)}
          ref={ref}
          onScroll={onScroll}
        >
          <Component className={cn("caption-bottom text-sm")} {...props} />
        </div>
      </TableContext.Provider>
    );
  },
);
Table.displayName = "Table";

const TableHeader = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement> & { ref?: React.Ref<HTMLTableSectionElement> }) => {
  const Component = useTableContext().renderAsDivs ? "div" : "thead";

  return (
    <Component
      ref={ref}
      className={cn("bg-neutral-950", className)}
      {...props}
    />
  );
};
TableHeader.displayName = "TableHeader";

const TableBody = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement> & {
  noBackground?: boolean;
  ref?: React.Ref<HTMLTableSectionElement>;
}) => {
  const Component = useTableContext().renderAsDivs ? "div" : "tbody";

  return <Component ref={ref} className={className} {...props} />;
};
TableBody.displayName = "TableBody";

const TableRow = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & {
  ref?: React.Ref<HTMLTableRowElement>;
}) => {
  const { renderAsDivs } = useTableContext();
  const Component = renderAsDivs ? "div" : "tr";

  return <Component ref={ref} className={cn("group hover:bg-neutral-800 transition-colors", className)} {...props} />;
};
TableRow.displayName = "TableRow";

const TableHead = ({
  className,
  ref,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { ref?: React.Ref<HTMLTableCellElement> }) => {
  const Component = useTableContext().renderAsDivs ? "div" : "th";

  return (
    <Component
      ref={ref}
      className={cn("!text-neutral-500 group-hover:bg-neutral-25 align-middle transition-colors", className)}
      {...props}
    />
  );
};
TableHead.displayName = "TableHead";

const TableCell = ({
  className,
  ref,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & {
  ref?: React.Ref<HTMLTableCellElement>;
}) => {
  const Component = useTableContext().renderAsDivs ? "div" : "td";

  return (
    <Component
      ref={ref}
      className={cn(
        "group-hover:bg-neutral-25 align-middle transition-colors",
        className,
      )}
      {...props}
    />
  );
};
TableCell.displayName = "TableCell";

// Not used in the project, but can be used in the future

// const TableCaption = ({
//   className,
//   ref,
//   ...props
// }: React.HTMLAttributes<HTMLTableCaptionElement> & { ref?: React.Ref<HTMLTableCaptionElement> }) => (
//   <caption ref={ref} className={cn("font-ibm mt-4 text-xs text-white", className)} {...props} />
// );
// TableCaption.displayName = "TableCaption";

// const TableFooter = ({
//   className,
//   ref,
//   ...props
// }: React.HTMLAttributes<HTMLTableSectionElement> & { ref?: React.Ref<HTMLTableSectionElement> }) => {
//   const Component = useTableContext().renderAsDivs ? "div" : "tfoot";

//   return <Component ref={ref} className={cn("bg-muted/50 border-t font-[500]", className)} {...props} />;
// };
// TableFooter.displayName = "TableFooter";

export { Table, TableHeader, TableBody, TableHead, TableRow, TableCell };
