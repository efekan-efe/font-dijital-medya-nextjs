import { twMerge } from "tailwind-merge";
import Image from "next/image";
import Link from "next/link";

const variants = {
  header: "bg-secondaryColor rounded-full text-white",
  filledButton: "bg-gradient-to-r from-primaryColor to-secondaryColor text-white rounded-full text-lg",
  emptyButton: "bg-transparent text-primaryColor border-2 border-primaryColor rounded-full text-lg",
};

const sizes = {
  md: "p-3 px-5",
  lg: "px-6 py-3",
};

const CustomButton = ({
  children,
  className,
  rightComponent,
  leftComponent,
  variant = "header",
  size = "md",
  iconLeft: IconLeft,
  iconRight: IconRight,
  imageLeft,
  imageRight,
  href,
  external = false,
  type = "button",
  ...rest
}) => {
  // Combine all classes into one variable so we can use it for both Button and Link
  const combinedClasses = twMerge("w-fit flex justify-center items-center gap-2 cursor-pointer whitespace-nowrap font-medium", variants[variant], sizes[size], className);

  // Define the inner content to avoid code duplication
  const content = (
    <>
      {imageLeft && <Image src={imageLeft} className="w-5 h-5" alt="" />}
      {IconLeft && <IconLeft className="w-5 h-5" aria-hidden="true" />}
      {leftComponent && leftComponent}
      {children}
      {imageRight && <Image src={imageRight} className="w-5 h-5" alt="" />}
      {IconRight && <IconRight className="w-5 h-5" aria-hidden="true" />}
      {rightComponent && rightComponent}
    </>
  );

  // href varsa link, yoksa buton
  if (href) {
    const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return (
      <Link href={href} className={combinedClasses} {...externalProps} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={combinedClasses} {...rest}>
      {content}
    </button>
  );
};

export { CustomButton };
