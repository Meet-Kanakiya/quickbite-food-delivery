const DeliveryIllustration = ({ className = "w-56 h-36" }) => (
    <svg
        viewBox="0 0 280 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
    >
        {/* Warm cream backdrop shapes */}
        <ellipse cx="140" cy="154" rx="108" ry="12" fill="#FFE2C8" />
        <path
            d="M36 96C36 52 78 24 140 24C202 24 244 52 244 96C244 128 214 146 140 146C66 146 36 128 36 96Z"
            fill="#FFF0E1"
        />
        {/* Speed lines */}
        <path d="M24 88H56M18 102H48M28 116H54" stroke="#FF7A1A" strokeWidth="3.5" strokeLinecap="round" />
        {/* Delivery Box */}
        <rect x="64" y="72" width="44" height="36" rx="8" fill="#F45A00" />
        <rect x="70" y="79" width="32" height="6" rx="3" fill="#FFAA6C" />
        {/* Scooter Body */}
        <path
            d="M72 118C72 106 86 102 108 102H154L174 82H196L184 124H96C80 124 72 122 72 118Z"
            fill="#FF7A1A"
        />
        <path d="M104 102H144L138 118H98L104 102Z" fill="#171717" />
        {/* Rider */}
        <circle cx="152" cy="52" r="14" fill="#F45A00" />
        <path d="M140 50C140 42 147 36 156 38C163 39 167 45 166 52H140Z" fill="#171717" />
        <path d="M138 52H168" stroke="#FFF4EA" strokeWidth="3" strokeLinecap="round" />
        {/* Rider Torso & Arms */}
        <path
            d="M126 98L140 68C144 63 156 64 162 72L178 82"
            stroke="#171717"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M142 74L168 83"
            stroke="#FF7A1A"
            strokeWidth="8"
            strokeLinecap="round"
        />
        {/* Wheels */}
        <circle cx="94" cy="134" r="18" fill="#171717" />
        <circle cx="94" cy="134" r="8" fill="#FFF4EA" />
        <circle cx="192" cy="134" r="18" fill="#171717" />
        <circle cx="192" cy="134" r="8" fill="#FFF4EA" />
        {/* Headlight */}
        <circle cx="196" cy="86" r="5" fill="#FFE066" />
    </svg>
);

export default DeliveryIllustration;
