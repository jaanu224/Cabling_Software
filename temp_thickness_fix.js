// Special function for thickness row with proper spacing
const addThicknessRow = (materialName, thicknessValue) => {
    checkNewPage(15);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    if (typeof doc.setCharSpace === 'function') {
        doc.setCharSpace(0);
    }
    
    // Manually render the text line by line without maxWidth
    const line1 = `Thickness of ${materialName} Sheath (Min.), t(\u03B4) (As per Appendix-I`;
    const line2 = `Taihan Data Sheet)`;
    
    doc.text(line1, margin + 2, yPos);
    doc.text(line2, margin + 2, yPos + 5);
    
    doc.text('=', margin + 115, yPos + 5);
    doc.text(thicknessValue, margin + 125, yPos + 5);
    yPos += 12;
};
