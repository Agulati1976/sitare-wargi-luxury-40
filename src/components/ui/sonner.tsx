import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      position="top-right"
      closeButton
      expand
      duration={3500}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "group flex items-center gap-3 w-full p-4 pr-10 rounded-none border border-border border-l-4 border-l-foreground bg-background text-foreground shadow-[0_8px_30px_rgb(0,0,0,0.08)] font-sans relative",
          title: "text-[13px] font-semibold tracking-[0.02em] leading-tight",
          description: "text-[12px] text-muted-foreground mt-0.5 leading-snug",
          icon: "flex items-center justify-center h-9 w-9 rounded-full bg-muted text-foreground shrink-0 [&>svg]:h-4 [&>svg]:w-4",
          actionButton:
            "ml-auto bg-foreground text-background text-[11px] font-semibold tracking-[0.12em] uppercase px-3 py-1.5 rounded-none",
          cancelButton: "text-xs text-muted-foreground",
          closeButton:
            "!absolute !top-2 !right-2 !left-auto !translate-x-0 !translate-y-0 !bg-transparent !border-0 !text-muted-foreground hover:!text-foreground !h-6 !w-6",
          success: "!border-l-emerald-600",
          error: "!border-l-red-600",
          warning: "!border-l-amber-500",
          info: "!border-l-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
