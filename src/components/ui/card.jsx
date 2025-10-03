import React from 'react';

export const Card = ({
  className = '',
  children,
  ...props
}) => {
  const baseClasses = 'rounded-lg border bg-card text-card-foreground shadow-sm';

  return (
    <div
      className={`${baseClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({
  className = '',
  children,
  ...props
}) => {
  const baseClasses = 'flex flex-col space-y-1.5 p-6';

  return (
    <div
      className={`${baseClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardTitle = ({
  className = '',
  children,
  ...props
}) => {
  const baseClasses = 'text-2xl font-semibold leading-none tracking-tight';

  return (
    <h3
      className={`${baseClasses} ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
};

export const CardDescription = ({
  className = '',
  children,
  ...props
}) => {
  const baseClasses = 'text-sm text-muted-foreground';

  return (
    <p
      className={`${baseClasses} ${className}`}
      {...props}
    >
      {children}
    </p>
  );
};

export const CardContent = ({
  className = '',
  children,
  ...props
}) => {
  const baseClasses = 'p-6 pt-0';

  return (
    <div
      className={`${baseClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};