import Link from "next/link";
import Image from "next/image";
import styles from "./Footer.module.css";
import { FaTwitter, FaInstagram, FaLinkedin, FaFacebook } from "react-icons/fa";

const Footer = () => {
	return (
		<footer className={styles.footer}>

			{/* TOP ROW */}
			<div className={styles.top}>
				<div className={styles.logoBox}>
					<Image
						src="/images/navbar/logo.png"
						alt="Builder Genie"
						width={120}
						height={40}
					/>
				</div>

				<div className={styles.right}>
					<p className={styles.tagline}>
						Be Your Own Builder | Architect | Interior Designer
					</p>

					<div className={styles.social}>
						<FaTwitter />
						<FaInstagram />
						<FaLinkedin />
						<FaFacebook />
					</div>
				</div>
			</div>

			{/* LINKS */}
			<div className={styles.links}>
				<div>
					<h4>COMPANY</h4>
					<ul>
						<li><Link href="#">About Us</Link></li>
						<li><Link href="#">How It Works</Link></li>
						<li><Link href="#">Careers</Link></li>
						<li><Link href="#">Blog</Link></li>
					</ul>
				</div>

				<div>
					<h4>SUPPORT</h4>
					<ul>
						<li><Link href="#">Help Center</Link></li>
						<li><Link href="#">Contact Us</Link></li>
						<li><Link href="#">FAQs</Link></li>
						<li><Link href="#">Privacy Policy</Link></li>
					</ul>
				</div>

				<div>
					<h4>SERVICES</h4>
					<ul>
						<li><Link href="#">Interior Design</Link></li>
						<li><Link href="#">Construction</Link></li>
						<li><Link href="#">Renovation</Link></li>
						<li><Link href="#">Repair & Maintenance</Link></li>
					</ul>
				</div>
			</div>

			{/* BOTTOM */}
			<div className={styles.bottom}>
				<p>© {new Date().getFullYear()} taco. All rights reserved.</p>

				<div className={styles.legal}>
					<Link href="#">Terms of Service</Link>
					<Link href="#">Privacy Policy</Link>
					<Link href="#">Cookie Policy</Link>
				</div>
			</div>

		</footer>
	);
};

export default Footer;