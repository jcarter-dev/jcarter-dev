import java.awt.*;
import java.awt.image.BufferedImage;
import javax.swing.*;

/** Stock Swing sample, with all existing behavior preserved. */
public class PaletteFixture {
    private final JPanel content = new JPanel(new GridLayout(0, 1));
    private final JTextField field = new JTextField("Ada");
    private final JButton greet = new JButton("Greet");
    private final JButton disabled = new JButton("Unavailable");
    private final JLabel result = new JLabel("Ready");
    private final JCheckBox emphasis = new JCheckBox("Use exclamation");

    PaletteFixture() {
        disabled.setEnabled(false);
        content.add(field); content.add(emphasis); content.add(greet); content.add(disabled); content.add(result);
        greet.addActionListener(e -> result.setText("Hello " + field.getText() + (emphasis.isSelected() ? "!" : ".")));
    }

    void applyGeneratedPalette() { AfterglowPalette.apply(content, greet); }

    private static void require(boolean check, String message) {
        if (!check) throw new IllegalStateException(message);
    }

    private void verify(Color expectedBg, Color expectedPanel, Color expectedAccent) {
        var original = greet.getActionListeners()[0];
        int originalCount = greet.getActionListeners().length;
        greet.doClick(0);
        require(result.getText().equals("Hello Ada."), "Original button failed");
        field.setText("Grace");
        emphasis.setSelected(true);
        applyGeneratedPalette();
        require(content.getBackground().equals(expectedBg) && field.getBackground().equals(expectedPanel)
               && greet.getBackground().equals(expectedAccent), "Colors differ from browser export");
        require(content.getForeground().equals(AfterglowPalette.WINDOW_TEXT)
                && field.getForeground().equals(AfterglowPalette.PANEL_TEXT)
                && greet.getForeground().equals(AfterglowPalette.ACCENT_TEXT),
                "Text colors differ from browser export");
        require(greet.getActionListeners().length == originalCount
               && greet.getActionListeners()[0] == original, "Palette replaced a callback");
        require(!disabled.isEnabled() && emphasis.isSelected() && field.isFocusable() && greet.isFocusable(),
                "Control behavior changed");
        greet.doClick(0);
        require(result.getText().equals("Hello Grace!"), "Original button no longer works");
        content.setSize(400, 250); content.doLayout();
        BufferedImage image=new BufferedImage(400,250,BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics=image.createGraphics();
        try { content.paint(graphics); } finally { graphics.dispose(); }
    }

    public static void main(String[] args) throws Exception {
        UIManager.setLookAndFeel(UIManager.getCrossPlatformLookAndFeelClassName());
        SwingUtilities.invokeAndWait(() -> {
            PaletteFixture demo = new PaletteFixture();
            if (args.length == 3) {
                demo.verify(Color.decode(args[0]),Color.decode(args[1]),Color.decode(args[2]));
                System.out.println("PASS unchanged callback, state, focusability, palette and headless paint");
                return;
            }
            demo.applyGeneratedPalette();
            JFrame frame=new JFrame("Existing Swing fixture with an Afterglow palette");
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.setContentPane(demo.content); frame.pack(); frame.setVisible(true);
        });
    }
}
