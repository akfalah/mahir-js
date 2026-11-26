'use client';

import { cn } from 'cn';

import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { ArrowDown, ArrowUp, ChevronsUpDown, FileX } from 'lucide-react';

export type Column<T> = {
  header: string;
  sortKey?: string; // set it to make the header clickable
  className?: string; // applied to the header and to every cell of the column
  cell(row: T, index: number): React.ReactNode;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  bordered?: boolean;
  skeletonRows?: number;
  getRowKey: (row: T) => number;
  loading: boolean;
  sortBy?: string;
  orderBy?: string;
  onSort?: (key: string) => void;
  emptyMessage?: string;
  minWidthClassName?: string;
};

export function PublicDataTable<T>({
  columns,
  rows,
  bordered = true,
  skeletonRows = 5,
  getRowKey,
  loading,
  sortBy,
  orderBy,
  onSort,
  emptyMessage,
  minWidthClassName = 'min-w-160',
}: Props<T>) {
  const firstLoad = loading && rows.length === 0;
  const refreshing = loading && rows.length > 0;

  return (
    <div
      className={cn(
        'w-full overflow-x-auto',
        bordered && 'rounded-xl border bg-card',
      )}
    >
      <Table className={cn('table-fixed w-full', minWidthClassName)}>
        <TableHeader>
          <TableRow>
            {columns.map((column) => {
              const sortKey = column.sortKey;
              const active = sortKey !== undefined && sortKey === sortBy;
              const Icon = !active
                ? ChevronsUpDown
                : orderBy === 'asc'
                  ? ArrowUp
                  : ArrowDown;

              return (
                <TableHead
                  key={column.header}
                  className={column.className}
                >
                  {sortKey ? (
                    <button
                      type={'button'}
                      onClick={() => onSort?.(sortKey)}
                      className='flex items-center justify-center gap-x-1 font-medium'
                    >
                      {column.header}
                      <Icon
                        className={cn(
                          'size-3.5',
                          !active && 'text-muted-foreground',
                        )}
                      />
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody
          className={cn(refreshing && 'opacity-50 transition-opacity')}
        >
          {firstLoad &&
            Array.from({ length: skeletonRows }, (_, index) => (
              <TableRow key={index}>
                {columns.map((column) => (
                  <TableCell
                    key={column.header}
                    className={column.className}
                  >
                    <Skeleton className='h-5 w-full' />
                  </TableCell>
                ))}
              </TableRow>
            ))}

          {!loading && rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className='h-48'
              >
                <div className='flex flex-col items-center justify-center gap-y-2 text-muted-foreground'>
                  <FileX className='size-6' />

                  <p>{emptyMessage}</p>
                </div>
              </TableCell>
            </TableRow>
          )}

          {rows.map((row, index) => (
            <TableRow key={getRowKey(row)}>
              {columns.map((column) => (
                <TableCell
                  key={column.header}
                  className={column.className}
                >
                  {column.cell(row, index)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
