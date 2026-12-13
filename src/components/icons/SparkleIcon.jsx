// Parıltı ikonu. Şekil layout'taki <IconSprite /> içinde bir kez tanımlıdır; burada yalnızca ona referans verilir.
// (Sayfada onlarca kez kullanıldığı için her seferinde tam path basmak HTML'i ~25 KB şişiriyordu.)
// Renk "fill-*" sınıfıyla verilir.
const SparkleIcon = ({ className = "" }) => {
  return (
    <svg className={className} width="17" height="16" viewBox="0 0 17 16" aria-hidden="true" focusable="false">
      <use href="#i-sparkle" />
    </svg>
  );
};

export default SparkleIcon;
