import { faker } from "@faker-js/faker";
import { Column } from "@tanstack/react-table";

export type User = {
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  comments: string;
};

export const createUser = (numUser: number) => {
  console.log("createUser");
  const users: User[] = [];
  for (let i = 0; i < numUser; i++) {
    users.push({
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      age: faker.number.int({ min: 18, max: 90 }),
      email: faker.internet.email(),
      comments: faker.lorem.sentences(3),
    });
  }
  return users;
};

export function getCommonPinningStyles<TData>({
  column,
  withBorder = false,
}: {
  column: Column<TData>;
  withBorder?: boolean;
}): React.CSSProperties {
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn =
    isPinned === "left" && column.getIsLastColumn("left");
  const isFirstRightPinnedColumn =
    isPinned === "right" && column.getIsFirstColumn("right");

  return {
    boxShadow: withBorder
      ? isLastLeftPinnedColumn
        ? "-4px 0 4px -4px var(--border) inset"
        : isFirstRightPinnedColumn
          ? "4px 0 4px -4px var(--border) inset"
          : undefined
      : undefined,
    left: isPinned === "left" ? 0 : undefined,
    right: isPinned === "right" ? 0 : undefined,
    paddingLeft: isPinned === "left" ? `8px` : undefined,
    paddingRight: isPinned === "right" ? `8px` : undefined,
    position: isPinned ? "sticky" : "relative",
    background: isPinned ? "var(--background)" : "var(--background)",
    zIndex: isPinned ? 1 : 0,
  };
}

// export const data: User[] = [
//     ...createUser(10000)
// ];
