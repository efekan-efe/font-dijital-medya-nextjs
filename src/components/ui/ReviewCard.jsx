import Image from "next/image";
import googleLogo from "@/assets/icons/google_logo.svg";

// Yıldızlar tek bir öğe: CSS maskesi + puana göre doldurulan renk (bkz. globals.css .star-rating).
// Kart başına 5 ayrı SVG basmak ana sayfa HTML'ini ~30 KB şişiriyordu.
const StarRating = ({ rating }) => {
  return <span role="img" aria-label={`5 üzerinden ${rating} yıldız`} className="star-rating" style={{ "--rating": rating }} />;
};

const ReviewCard = ({ name, image, rating, date, comment }) => {
  return (
    <div
      className="flex flex-col justify-between gap-3 min-h-[220px] py-6 px-4 bg-white relative border border-secondaryColor/20 rounded-xl
    max-sm:w-full max-sm:min-w-0"
    >
      <div className="absolute right-0 bottom-0 max-w-24 w-full opacity-25">
        <Image className="w-full h-full" src={googleLogo} alt="Google İkonu" />
      </div>
      <div className="flex flex-col gap-2">
        <StarRating rating={rating} />
        <p className="leading-[25.6px]">{comment}</p>
      </div>

      <div className="flex justify-start items-center gap-2">
        <div className="max-w-12 max-h-12 w-full h-full rounded-full">
          <Image className="w-full h-full" src={image} alt={name} />
        </div>
        <div className="flex flex-col ">
          <p className="font-medium text-primaryBlack">{name}</p>
          <p className="text-[#697586]">{date}</p>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;
