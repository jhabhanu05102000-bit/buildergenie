'use client';

import Image from 'next/image';
import styles from './WhatsAppChat.module.css';

const WhatsAppChat = () => {
  const handleWhatsAppClick = () => {
    // Replace with your WhatsApp number
    const phoneNumber = '919871545752'; // Add your WhatsApp number here
    const message = 'Hello! I need help with Builder Genie.';
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className={styles.whatsappButton} onClick={handleWhatsAppClick}>
      <Image
        src="/images/whatsapp.png"
        alt="WhatsApp Chat"
        width={50}
        height={50}
        className={styles.whatsappIcon}
      />
    </div>
  );
};

export default WhatsAppChat; 