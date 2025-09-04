import { FaAmazon } from "react-icons/fa";
import { FaEbay } from "react-icons/fa";
import { BiLogoEtsy } from "react-icons/bi";
import { AiOutlineAlibaba } from "react-icons/ai";

const getSourceLogo = (source) => {
    switch (source.toLowerCase()) {
        case 'amazon':
            return <FaAmazon size={35} />;
        case 'ebay':
            return <FaEbay size={35}/>;
        case 'etsy':
            return <BiLogoEtsy size={35} />;
            case 'alibaba':
            return <AiOutlineAlibaba size={35}/>;
        default:
            return source;
    }
}

export default getSourceLogo