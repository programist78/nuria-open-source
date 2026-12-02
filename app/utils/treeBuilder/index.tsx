import type { FC, ReactNode } from "react";

const treeBuilder = <T extends object = {}>(
  componentsWithProps: Array<[FC<any>, T?]>
) => {
  const initialComponent = ({ children }: { children: ReactNode }) => children;

  return componentsWithProps.reduce(
    (AccumulatedComponent, [Provider, props = {}]) => {
      return ({ children }: { children: ReactNode }) => (
        <AccumulatedComponent>
          <Provider {...props}>{children}</Provider>
        </AccumulatedComponent>
      );
    },
    initialComponent
  );
};

export default treeBuilder;
