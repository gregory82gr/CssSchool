/* The sources of every chapter: the official documentation and standards behind it, for people
   who want to check a fact or read further. window.SOURCES[chapter id] = [[title, address], …].
   renderSources() in index.html shows them at the end of the chapter. The chapters of Level 6 keep
   theirs in their own text (block "aifacts"), because facts about AI products change faster.
   When you open the links again to check them, change CHECKED. */
window.SOURCES = {
  CHECKED: '25 December 2026',
  ch01: [
    ["MDN: How the web works", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"],
    ["MDN: How browsers load websites", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_browsers_load_websites"],
    ["WHATWG: HTML standard", "https://html.spec.whatwg.org/multipage/"],
  ],
  ch02: [
    ["MDN: Basic HTML syntax", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax"],
    ["MDN: What's in the head? Web page metadata", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata"],
    ["WHATWG HTML standard: the head element", "https://html.spec.whatwg.org/multipage/semantics.html#the-head-element"],
  ],
  ch03: [
    ["MDN: Headings and paragraphs", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Headings_and_paragraphs"],
    ["MDN: Emphasis and importance", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Emphasis_and_importance"],
    ["MDN: Lists", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Lists"],
    ["WHATWG HTML standard: text-level semantics", "https://html.spec.whatwg.org/multipage/text-level-semantics.html"],
  ],
  ch04: [
    ["MDN: Creating links", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Creating_links"],
    ["MDN: HTML images", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_images"],
    ["MDN: What is a URL?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL"],
    ["W3C: Images tutorial (alternative text)", "https://www.w3.org/WAI/tutorials/images/"],
  ],
  ch05: [
    ["MDN: Structuring documents", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Structuring_documents"],
    ["MDN: <main> HTML main element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/main"],
    ["W3C: Landmark regions", "https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/"],
  ],
  ch06: [
    ["MDN: What is CSS?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/What_is_CSS"],
    ["MDN: Getting started with CSS", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Getting_started"],
    ["MDN: Introduction to CSS syntax: declarations, rulesets, and statements", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Syntax/Introduction"],
    ["W3C: CSS Syntax Module Level 3", "https://www.w3.org/TR/css-syntax-3/"],
  ],
  ch07: [
    ["MDN: Basic CSS selectors", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Basic_selectors"],
    ["MDN: CSS selectors", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Selectors"],
    ["W3C: Selectors Level 4", "https://www.w3.org/TR/selectors-4/"],
  ],
  ch08: [
    ["MDN: CSS values and units", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Values_and_units"],
    ["MDN: CSS color values", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Color_values"],
    ["W3C: CSS Values and Units Module Level 4", "https://www.w3.org/TR/css-values-4/"],
    ["W3C: CSS Color Module Level 4", "https://www.w3.org/TR/css-color-4/"],
  ],
  ch09: [
    ["MDN: Fundamental text and font styling", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling/Fundamentals"],
    ["MDN: Web fonts", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling/Web_fonts"],
    ["MDN: CSS fonts", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fonts"],
    ["W3C: CSS Fonts Module Level 4", "https://www.w3.org/TR/css-fonts-4/"],
  ],
  ch10: [
    ["MDN: The box model", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model"],
    ["MDN: Introduction to the CSS box model", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Introduction"],
    ["MDN: Mastering margin collapsing", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing"],
    ["W3C: CSS Box Model Module Level 3", "https://www.w3.org/TR/css-box-3/"],
  ],
  ch11: [
    ["MDN: Backgrounds and borders", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Backgrounds_and_borders"],
    ["MDN: Using CSS gradients", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Images/Using_gradients"],
    ["W3C: CSS Backgrounds and Borders Module Level 3", "https://www.w3.org/TR/css-backgrounds-3/"],
  ],
  js01: [
    ["MDN: What is JavaScript?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript"],
    ["MDN, JavaScript guide: Introduction", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Introduction"],
    ["ECMAScript: the specification of the language", "https://tc39.es/ecma262/"],
  ],
  js02: [
    ["MDN: Storing the information you need: Variables", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Variables"],
    ["MDN, JavaScript guide: Grammar and types", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types"],
    ["MDN, JavaScript guide: JavaScript data types and data structures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures"],
  ],
  js03: [
    ["MDN: Making decisions in your code: conditionals", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Conditionals"],
    ["MDN: Arrays", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Arrays"],
    ["MDN, JavaScript reference: for...of", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of"],
  ],
  js04: [
    ["MDN: Functions: reusable blocks of code", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Functions"],
    ["MDN: Function return values", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Return_values"],
    ["MDN, JavaScript guide: Functions", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions"],
  ],
  js05: [
    ["MDN: DOM scripting introduction", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/DOM_scripting"],
    ["MDN: Introduction to events", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events"],
    ["WHATWG: DOM standard", "https://dom.spec.whatwg.org/"],
  ],
  git01: [
    ["Pro Git: What is Git?", "https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F"],
    ["Pro Git: Recording Changes to the Repository", "https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository"],
    ["Pro Git: Undoing Things", "https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things"],
    ["Visual Studio Code: Source control", "https://code.visualstudio.com/docs/sourcecontrol/overview"],
  ],
  ch12: [
    ["MDN: HTML table basics", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_table_basics"],
    ["MDN: HTML table accessibility", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Table_accessibility"],
    ["W3C: Tables tutorial", "https://www.w3.org/WAI/tutorials/tables/"],
    ["WHATWG HTML standard: tables", "https://html.spec.whatwg.org/multipage/tables.html"],
  ],
  ch13: [
    ["MDN: Your first form", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Your_first_form"],
    ["MDN: <label> HTML label element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label"],
    ["W3C: Forms tutorial", "https://www.w3.org/WAI/tutorials/forms/"],
    ["WHATWG HTML standard: forms", "https://html.spec.whatwg.org/multipage/forms.html"],
  ],
  ch14: [
    ["MDN: The HTML5 input types", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/HTML5_input_types"],
    ["MDN: Client-side form validation", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation"],
    ["MDN: autocomplete HTML attribute", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete"],
    ["WHATWG HTML standard: the input element", "https://html.spec.whatwg.org/multipage/input.html"],
  ],
  ch15: [
    ["MDN: HTML video and audio", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_video_and_audio"],
    ["MDN: From object to iframe: general embedding technologies", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/General_embedding_technologies"],
    ["WHATWG HTML standard: media elements", "https://html.spec.whatwg.org/multipage/media.html"],
  ],
  ch16: [
    ["MDN: Handling conflicts", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Handling_conflicts"],
    ["MDN: Specificity", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity"],
    ["MDN: Introduction to the CSS cascade", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction"],
    ["W3C: CSS Cascading and Inheritance Module Level 5", "https://www.w3.org/TR/css-cascade-5/"],
  ],
  ch17: [
    ["MDN: Inheritance", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance"],
    ["MDN: CSS property value processing", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Property_value_processing"],
    ["W3C: CSS Cascading and Inheritance Module Level 5", "https://www.w3.org/TR/css-cascade-5/"],
  ],
  ch18: [
    ["MDN: Combinators", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Combinators"],
    ["MDN: Attribute selectors", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Attribute_selectors"],
    ["W3C: Selectors Level 4", "https://www.w3.org/TR/selectors-4/"],
  ],
  ch19: [
    ["MDN: Pseudo-classes and pseudo-elements", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Pseudo_classes_and_elements"],
    ["MDN: CSS pseudo-elements", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Pseudo-elements"],
    ["MDN: CSS generated content", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Generated_content"],
    ["W3C: Selectors Level 4", "https://www.w3.org/TR/selectors-4/"],
  ],
  ch20: [
    ["MDN: Block and inline layout in normal flow", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Block_and_inline_layout"],
    ["MDN: Overflowing content", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Overflow"],
    ["W3C: CSS Display Module Level 3", "https://www.w3.org/TR/css-display-3/"],
    ["W3C: CSS Overflow Module Level 3", "https://www.w3.org/TR/css-overflow-3/"],
  ],
  ch21: [
    ["MDN: Positioning", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Positioning"],
    ["MDN: Stacking context", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context"],
    ["MDN: Layout and the containing block", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Containing_block"],
    ["W3C: CSS Positioned Layout Module Level 3", "https://www.w3.org/TR/css-position-3/"],
  ],
  ch22: [
    ["MDN: Basic concepts of flexbox", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts"],
    ["MDN: Aligning items in a flex container", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Aligning_items"],
    ["W3C: CSS Flexible Box Layout Module Level 1", "https://www.w3.org/TR/css-flexbox-1/"],
  ],
  ch23: [
    ["MDN: Mastering wrapping of flex items", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Wrapping_items"],
    ["MDN: Controlling ratios of flex items along the main axis", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Controlling_flex_item_ratios"],
    ["W3C: CSS Flexible Box Layout Module Level 1", "https://www.w3.org/TR/css-flexbox-1/"],
  ],
  ch24: [
    ["MDN: Basic concepts of grid layout", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts"],
    ["MDN: Grid layout using line-based placement", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Line-based_placement"],
    ["W3C: CSS Grid Layout Module Level 2", "https://www.w3.org/TR/css-grid-2/"],
  ],
  ch25: [
    ["MDN: Grid template areas", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Grid_template_areas"],
    ["MDN: Auto-placement in grid layout", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Auto-placement"],
    ["W3C: CSS Grid Layout Module Level 2", "https://www.w3.org/TR/css-grid-2/"],
  ],
  ch26: [
    ["MDN: Responsive web design", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design"],
    ["MDN: <meta name=\"viewport\"> HTML attribute value", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport"],
    ["MDN: Viewport concepts", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/CSSOM_view/Viewport_concepts"],
  ],
  ch27: [
    ["MDN: Sizing items in CSS", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Sizing"],
    ["MDN: min() CSS function", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/min"],
    ["MDN: Understanding and setting aspect ratios", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_sizing/Aspect_ratios"],
    ["W3C: CSS Box Sizing Module Level 3", "https://www.w3.org/TR/css-sizing-3/"],
  ],
  ch28: [
    ["MDN: Using media queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using"],
    ["MDN: Media query fundamentals", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Media_queries"],
    ["W3C: Media Queries Level 5", "https://www.w3.org/TR/mediaqueries-5/"],
  ],
  ch29: [
    ["MDN: clamp() CSS function", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp"],
    ["MDN: text-wrap CSS property", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap"],
    ["MDN: Wrapping and breaking text", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Text/Wrapping_breaking_text"],
    ["W3C, Understanding WCAG 2.2: Resize Text", "https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html"],
  ],
  ch30: [
    ["MDN: Using responsive images in HTML", "https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images"],
    ["MDN: Lazy loading", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading"],
    ["MDN: <picture> HTML picture element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture"],
    ["WHATWG HTML standard: images", "https://html.spec.whatwg.org/multipage/images.html"],
  ],
  ch31: [
    ["MDN: <nav> HTML navigation section element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/nav"],
    ["MDN: ARIA: aria-current attribute", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current"],
    ["MDN: ARIA: aria-expanded attribute", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded"],
    ["W3C: Menus tutorial", "https://www.w3.org/WAI/tutorials/menus/"],
  ],
  ch32: [
    ["MDN: Realizing common layouts using grids", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Common_grid_layouts"],
    ["MDN: Typical use cases of flexbox", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Use_cases"],
    ["MDN: position CSS property", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position"],
  ],
  ch33: [
    ["MDN: CSS container queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries"],
    ["MDN: Using container size and style queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_size_and_style_queries"],
    ["W3C: CSS Conditional Rules Module Level 5", "https://www.w3.org/TR/css-conditional-5/"],
  ],
  ch34: [
    ["MDN: CSS table", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Table"],
    ["MDN: <table> HTML table element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/table"],
    ["W3C: Tables tutorial", "https://www.w3.org/WAI/tutorials/tables/"],
  ],
  ch35: [
    ["MDN: Debugging CSS", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Debugging_CSS"],
    ["MDN: Using media queries for accessibility", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility"],
    ["MDN: What are browser developer tools?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools"],
  ],
  js06: [
    ["MDN: Document Object Model (DOM)", "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model"],
    ["MDN: Selection and traversal on the DOM tree", "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Selection_and_traversal_on_the_DOM_tree"],
    ["MDN: Attribute reflection", "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Reflected_attributes"],
    ["WHATWG: DOM standard", "https://dom.spec.whatwg.org/"],
  ],
  js07: [
    ["MDN: Event bubbling", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling"],
    ["MDN: EventTarget: addEventListener() method", "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener"],
    ["MDN: Event: preventDefault() method", "https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault"],
    ["WHATWG: DOM standard", "https://dom.spec.whatwg.org/"],
  ],
  js08: [
    ["MDN, JavaScript guide: Indexed collections", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections"],
    ["MDN, JavaScript guide: Working with objects", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects"],
    ["MDN, JavaScript reference: Array", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array"],
  ],
  js09: [
    ["MDN: Sending forms through JavaScript", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Sending_forms_through_JavaScript"],
    ["MDN: FormData", "https://developer.mozilla.org/en-US/docs/Web/API/FormData"],
    ["MDN: HTMLFormElement: submit event", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event"],
  ],
  js10: [
    ["MDN: ARIA: aria-expanded attribute", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded"],
    ["MDN: <dialog> HTML dialog element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog"],
    ["W3C: ARIA patterns", "https://www.w3.org/WAI/ARIA/apg/patterns/"],
  ],
  js11: [
    ["MDN: Window: matchMedia() method", "https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia"],
    ["MDN: Intersection Observer API", "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API"],
    ["MDN: ResizeObserver", "https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver"],
  ],
  js12: [
    ["MDN: Using the Web Storage API", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API"],
    ["MDN, JavaScript reference: JSON", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON"],
    ["MDN: Same-origin policy", "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy"],
  ],
  ch36: [
    ["MDN: Using CSS transitions", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transitions/Using"],
    ["MDN: Using CSS transforms", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transforms/Using"],
    ["MDN: Animation performance and frame rate", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate"],
    ["W3C: CSS Transitions Module Level 1", "https://www.w3.org/TR/css-transitions-1/"],
  ],
  ch37: [
    ["MDN: Using CSS animations", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Animations/Using"],
    ["MDN: prefers-reduced-motion CSS media feature", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion"],
    ["W3C: CSS Animations Module Level 1", "https://www.w3.org/TR/css-animations-1/"],
  ],
  ch38: [
    ["MDN: Using CSS custom properties (variables)", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties"],
    ["MDN: prefers-color-scheme CSS media feature", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme"],
    ["W3C: CSS Custom Properties for Cascading Variables Module Level 1", "https://www.w3.org/TR/css-variables-1/"],
  ],
  ch39: [
    ["MDN: Using CSS nesting", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting/Using"],
    ["MDN: Cascade layers", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers"],
    ["MDN: :has() CSS pseudo-class", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has"],
    ["W3C: CSS Nesting Module Level 1", "https://www.w3.org/TR/css-nesting-1/"],
  ],
  ch40: [
    ["MDN: Using media queries for accessibility", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility"],
    ["MDN: forced-colors CSS media feature", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors"],
    ["MDN: prefers-contrast CSS media feature", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast"],
    ["W3C: Media Queries Level 5", "https://www.w3.org/TR/mediaqueries-5/"],
  ],
  ch41: [
    ["MDN: HTML: A good basis for accessibility", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML"],
    ["MDN: What is accessibility?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/What_is_accessibility"],
    ["W3C: Web Content Accessibility Guidelines (WCAG) 2.2", "https://www.w3.org/TR/WCAG22/"],
    ["W3C: ARIA in HTML", "https://www.w3.org/TR/html-aria/"],
  ],
  ch42: [
    ["MDN: CSS and JavaScript accessibility best practices", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/CSS_and_JavaScript"],
    ["MDN: :focus-visible CSS pseudo-class", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible"],
    ["W3C, Understanding WCAG 2.2: Contrast (Minimum)", "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"],
    ["W3C, Understanding WCAG 2.2: Focus Visible", "https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html"],
  ],
  ch43: [
    ["MDN: What's in the head? Web page metadata", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata"],
    ["MDN: <meta name> HTML attribute", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name"],
    ["Google Search Central: SEO starter guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"],
    ["The Open Graph protocol", "https://ogp.me/"],
  ],
  ch44: [
    ["MDN: Organizing your CSS", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Organizing"],
    ["MDN: Debugging CSS", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Debugging_CSS"],
    ["BEM: the methodology", "https://en.bem.info/methodology/"],
  ],
  js21: [
    ["MDN, JavaScript guide: Loops and iteration", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration"],
    ["MDN, JavaScript reference: for", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for"],
    ["MDN, JavaScript reference: while", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while"],
    ["MDN, JavaScript reference: break", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/break"],
  ],
  js22: [
    ["MDN, JavaScript guide: JavaScript data types and data structures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures"],
    ["MDN, JavaScript guide: Equality comparisons and sameness", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness"],
    ["MDN: Window: structuredClone() method", "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone"],
  ],
  js23: [
    ["MDN, JavaScript guide: Closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"],
    ["MDN, glossary: Scope", "https://developer.mozilla.org/en-US/docs/Glossary/Scope"],
    ["ECMAScript specification: environment records", "https://tc39.es/ecma262/#sec-environment-records"],
  ],
  js24: [
    ["MDN, JavaScript guide: Closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"],
    ["MDN, JavaScript reference: let", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let"],
    ["MDN, glossary: Debounce", "https://developer.mozilla.org/en-US/docs/Glossary/Debounce"],
  ],
  js25: [
    ["MDN, JavaScript reference: this", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this"],
    ["MDN, JavaScript reference: Arrow function expressions", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions"],
    ["MDN, JavaScript reference: Function.prototype.bind()", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind"],
  ],
  js26: [
    ["MDN, JavaScript guide: Using classes", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes"],
    ["MDN, JavaScript reference: Private elements", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements"],
    ["MDN, JavaScript reference: static", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static"],
  ],
  js27: [
    ["MDN, JavaScript guide: Inheritance and the prototype chain", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain"],
    ["MDN, JavaScript reference: extends", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends"],
    ["MDN, JavaScript reference: super", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super"],
  ],
  js13: [
    ["MDN, JavaScript guide: JavaScript modules", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules"],
    ["MDN, JavaScript reference: import", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import"],
    ["MDN, JavaScript reference: export", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export"],
  ],
  js14: [
    ["MDN: Using the Fetch API", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"],
    ["MDN, JavaScript guide: Using promises", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises"],
    ["MDN, JavaScript reference: async function", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function"],
    ["WHATWG: Fetch standard", "https://fetch.spec.whatwg.org/"],
  ],
  js15: [
    ["MDN, JavaScript reference: Array.prototype.sort()", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort"],
    ["MDN, JavaScript reference: Intl", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl"],
    ["MDN, JavaScript reference: Date", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date"],
  ],
  js16: [
    ["MDN: Critical rendering path", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path"],
    ["MDN: Populating the page: how browsers work", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work"],
    ["MDN, JavaScript reference: JavaScript execution model", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model"],
  ],
  js17: [
    ["MDN: ARIA live regions", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions"],
    ["MDN: Keyboard-navigable JavaScript widgets", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Keyboard-navigable_JavaScript_widgets"],
    ["W3C: ARIA Authoring Practices Guide", "https://www.w3.org/WAI/ARIA/apg/"],
  ],
  js18: [
    ["MDN: JavaScript debugging and error handling", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Debugging_JavaScript"],
    ["MDN, JavaScript reference: debugger", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/debugger"],
    ["ESLint documentation", "https://eslint.org/docs/latest/"],
  ],
  js19: [
    ["MDN: Client-side form validation", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation"],
    ["MDN: Using HTML form validation and the Constraint Validation API", "https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation"],
    ["MDN: HTMLInputElement: setCustomValidity() method", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setCustomValidity"],
    ["W3C: Validating input", "https://www.w3.org/WAI/tutorials/forms/validation/"],
  ],
  js20: [
    ["MDN: AbortController", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"],
    ["MDN: autocomplete HTML attribute", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete"],
    ["MDN: ARIA: aria-invalid attribute", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid"],
    ["W3C, Understanding WCAG 2.2: Error Identification", "https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html"],
  ],
  ts01: [
    ["TypeScript: The TypeScript Handbook", "https://www.typescriptlang.org/docs/handbook/intro.html"],
    ["TypeScript: TypeScript for the New Programmer", "https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html"],
  ],
  ts02: [
    ["TypeScript: Everyday Types", "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html"],
    ["TypeScript: The Basics", "https://www.typescriptlang.org/docs/handbook/2/basic-types.html"],
  ],
  ts03: [
    ["TypeScript: Object Types", "https://www.typescriptlang.org/docs/handbook/2/objects.html"],
    ["TypeScript: Everyday Types", "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html"],
  ],
  ts04: [
    ["TypeScript: Narrowing", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html"],
  ],
  ts05: [
    ["TypeScript: Generics", "https://www.typescriptlang.org/docs/handbook/2/generics.html"],
    ["TypeScript: DOM Manipulation", "https://www.typescriptlang.org/docs/handbook/dom-manipulation.html"],
  ],
  ts06: [
    ["TypeScript: What is a tsconfig.json", "https://www.typescriptlang.org/docs/handbook/tsconfig-json.html"],
    ["TypeScript: Modules - Introduction", "https://www.typescriptlang.org/docs/handbook/modules/introduction.html"],
  ],
  nd01: [
    ["Node.js: Introduction to Node.js", "https://nodejs.org/learn/getting-started/introduction-to-nodejs"],
    ["Node.js: process", "https://nodejs.org/api/process.html"],
    ["Node.js: Command-line API", "https://nodejs.org/api/cli.html"],
  ],
  nd02: [
    ["Node.js: ECMAScript modules", "https://nodejs.org/api/esm.html"],
    ["Node.js: Packages", "https://nodejs.org/api/packages.html"],
    ["npm: package.json", "https://docs.npmjs.com/cli/v11/configuring-npm/package-json"],
    ["Semantic Versioning 2.0.0", "https://semver.org/"],
  ],
  nd03: [
    ["Node.js: File system", "https://nodejs.org/api/fs.html"],
    ["Node.js: Path", "https://nodejs.org/api/path.html"],
  ],
  nd04: [
    ["MDN: Overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview"],
    ["MDN: HTTP messages", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages"],
    ["Node.js: HTTP", "https://nodejs.org/api/http.html"],
  ],
  nd05: [
    ["MDN: HTTP response status codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status"],
    ["MDN: HTTP request methods", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods"],
    ["RFC 9110: HTTP Semantics", "https://www.rfc-editor.org/rfc/rfc9110"],
    ["RFC 5789: PATCH Method for HTTP", "https://www.rfc-editor.org/rfc/rfc5789"],
  ],
  nd06: [
    ["MDN: Cross-Origin Resource Sharing (CORS)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS"],
    ["MDN: Using the Fetch API", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"],
    ["MDN: URLSearchParams", "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams"],
  ],
  nd07: [
    ["Node.js: Test runner", "https://nodejs.org/api/test.html"],
    ["Node.js: Assert", "https://nodejs.org/api/assert.html"],
    ["Node.js: Environment variables", "https://nodejs.org/api/environment_variables.html"],
  ],
  sh01: [
    ["MDN: What are browser developer tools?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools"],
    ["MDN: Debugging CSS", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Debugging_CSS"],
    ["Chrome DevTools", "https://developer.chrome.com/docs/devtools"],
  ],
  sh02: [
    ["Pro Git, the book", "https://git-scm.com/book/en/v2"],
    ["Git reference", "https://git-scm.com/docs"],
    ["GitHub: Get started", "https://docs.github.com/en/get-started"],
  ],
  sh03: [
    ["MDN: Security", "https://developer.mozilla.org/en-US/docs/Web/Security"],
    ["MDN: Content Security Policy (CSP)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP"],
    ["MDN: Same-origin policy", "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy"],
    ["OWASP: Cross-site scripting prevention", "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"],
    ["OWASP: Cross-site request forgery prevention", "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"],
  ],
  sh04: [
    ["MDN: Deploying our app", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_tools/Deployment"],
    ["GitHub Pages documentation", "https://docs.github.com/en/pages"],
    ["Render documentation", "https://render.com/docs"],
  ],
  net01: [
    ["MDN: How the web works", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"],
    ["MDN: How does the Internet work?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work"],
    ["MDN: Navigation and resource timings", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Navigation_and_resource_timings"],
  ],
  net02: [
    ["RFC 1122: Requirements for Internet Hosts - Communication Layers", "https://www.rfc-editor.org/rfc/rfc1122"],
    ["RFC 791: Internet Protocol", "https://www.rfc-editor.org/rfc/rfc791"],
    ["RFC 8200: Internet Protocol, Version 6 (IPv6) Specification", "https://www.rfc-editor.org/rfc/rfc8200"],
  ],
  net03: [
    ["RFC 1918: Address Allocation for Private Internets", "https://www.rfc-editor.org/rfc/rfc1918"],
    ["RFC 4632: Classless Inter-domain Routing (CIDR)", "https://www.rfc-editor.org/rfc/rfc4632"],
    ["RFC 792: Internet Control Message Protocol (ICMP)", "https://www.rfc-editor.org/rfc/rfc792"],
    ["RFC 5952: A Recommendation for IPv6 Address Text Representation", "https://www.rfc-editor.org/rfc/rfc5952"],
  ],
  net09: [
    ["RFC 1034: Domain names - concepts and facilities", "https://www.rfc-editor.org/rfc/rfc1034"],
    ["RFC 1035: Domain names - implementation and specification", "https://www.rfc-editor.org/rfc/rfc1035"],
    ["RFC 2308: Negative Caching of DNS Queries (DNS NCACHE)", "https://www.rfc-editor.org/rfc/rfc2308"],
    ["RFC 8484: DNS Queries over HTTPS (DoH)", "https://www.rfc-editor.org/rfc/rfc8484"],
  ],
  net04: [
    ["RFC 9293: Transmission Control Protocol (TCP)", "https://www.rfc-editor.org/rfc/rfc9293"],
    ["RFC 1071: Computing the Internet checksum", "https://www.rfc-editor.org/rfc/rfc1071"],
  ],
  net05: [
    ["RFC 9293: Transmission Control Protocol (TCP)", "https://www.rfc-editor.org/rfc/rfc9293"],
    ["RFC 5681: TCP Congestion Control", "https://www.rfc-editor.org/rfc/rfc5681"],
    ["RFC 6298: Computing TCP's Retransmission Timer", "https://www.rfc-editor.org/rfc/rfc6298"],
    ["RFC 9438: CUBIC for Fast and Long-Distance Networks", "https://www.rfc-editor.org/rfc/rfc9438"],
  ],
  net06: [
    ["RFC 768: User Datagram Protocol", "https://www.rfc-editor.org/rfc/rfc768"],
    ["RFC 9000: QUIC: A UDP-Based Multiplexed and Secure Transport", "https://www.rfc-editor.org/rfc/rfc9000"],
    ["RFC 9114: HTTP/3", "https://www.rfc-editor.org/rfc/rfc9114"],
  ],
  net07: [
    ["MDN: Transport Layer Security (TLS)", "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security"],
    ["RFC 9846: The Transport Layer Security (TLS) Protocol Version 1.3", "https://www.rfc-editor.org/rfc/rfc9846"],
    ["RFC 9525: Service Identity in TLS", "https://www.rfc-editor.org/rfc/rfc9525"],
    ["RFC 8555: Automatic Certificate Management Environment (ACME)", "https://www.rfc-editor.org/rfc/rfc8555"],
  ],
  net08: [
    ["MDN: HTTP caching", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"],
    ["RFC 9110: HTTP Semantics", "https://www.rfc-editor.org/rfc/rfc9110"],
    ["RFC 9111: HTTP Caching", "https://www.rfc-editor.org/rfc/rfc9111"],
    ["RFC 9112: HTTP/1.1", "https://www.rfc-editor.org/rfc/rfc9112"],
    ["RFC 9113: HTTP/2", "https://www.rfc-editor.org/rfc/rfc9113"],
  ],
};
