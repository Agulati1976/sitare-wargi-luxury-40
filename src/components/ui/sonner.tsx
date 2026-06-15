import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      position="top-right"
      richColors
      closeButton
      expand
      duration={3500}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-xl group-[.toaster]:rounded-md group-[.toaster]:font-sans",
          title: "group-[.toast]:text-sm group-[.toast]:font-semibold group-[.toast]:tracking-tight",
          description: "group-[.toast]:text-xs group-[.toast]:text-muted-foreground group-[.toast]:mt-0.5",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:text-xs group-[.toast]:tracking-wider group-[.toast]:uppercase",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          closeButton: "group-[.toast]:bg-background group-[.toast]:border-border",
          success: "group-[.toaster]:!bg-background group-[.toaster]:!text-foreground group-[.toaster]:!border-l-4 group-[.toaster]:!border-l-emerald-500",
          error: "group-[.toaster]:!bg-background group-[.toaster]:!text-foreground group-[.toaster]:!border-l-4 group-[.toaster]:!border-l-red-500",
          warning: "group-[.toaster]:!bg-background group-[.toaster]:!text-foreground group-[.toaster]:!border-l-4 group-[.toaster]:!border-l-amber-500",
          info: "group-[.toaster]:!bg-background group-[.toaster]:!text-foreground group-[.toaster]:!border-l-4 group-[.toaster]:!border-l-blue-500",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
