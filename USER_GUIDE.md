# Academic AI Decision-Support Chatbot - User Guide for Students

## Getting Started

### 1. Sign In

Visit the application and click **"Sign In to Begin"** to authenticate with your Manus account. Once signed in, you'll see the main interface with an **"Open Chatbot"** button.

### 2. Create a New Session

Click **"Start Chatting Now"** or **"Open Chatbot"** to enter the chat interface. A new session will be created automatically, or you can create additional sessions by clicking **"New Session"** in the header.

## Using the Chatbot

### Uploading Your Assignment

1. **Click "Upload PDF Assignment"** in the input area
2. **Select your lab assignment PDF** from your computer
3. The system will:
   - Validate the file (must be PDF, max 50MB)
   - Extract all text from the document
   - Display the file name and size
   - Make the content available for the AI to reference

**Tips:**
- Ensure your PDF is readable (not scanned as image-only)
- Include the full problem statement, data, and any instructions
- The AI will use this context to provide relevant guidance

### Asking Questions

1. **Type your question** in the message input box
2. **Press Enter** or click **Send** to submit
3. **Wait for the AI response** (typically 10-30 seconds)
4. The AI will:
   - Reference your uploaded document
   - Explain concepts step-by-step
   - Suggest approaches without solving the problem
   - Provide code examples when appropriate

**Question Examples:**

- "What does the reorder point represent in an (s,Q) system?"
- "How do I calculate the fill rate from the given demand distribution?"
- "Can you explain the relationship between service level and safety stock?"
- "What Python libraries should I use to implement this model?"

### Understanding AI Responses

The AI structures responses with:

- **Clarification**: Confirms understanding of your question
- **Approach**: Explains the methodology before calculations
- **Step-by-Step Reasoning**: Works through the problem methodically
- **Code Examples**: Clean, commented Python code when relevant
- **Interpretation**: Explains what results mean in practical terms
- **Extensions**: Suggests variations or follow-up analyses

**Example Response Structure:**

```
## Understanding Your Question
[AI clarifies what you're asking]

## Key Concepts
[Explains relevant inventory management theory]

## Approach
[Outlines the methodology]

## Step-by-Step Reasoning
1. First, we need to...
2. Then, we calculate...
3. Finally, we interpret...

## Python Implementation
[Code example with comments]

## Practical Interpretation
[What the results mean for your business scenario]
```

## Inventory Management Topics

The AI specializes in:

### (s, Q) Inventory Systems
- **Reorder Point (s)**: When to order
- **Order Quantity (Q)**: How much to order
- **Continuous-Review Policy**: Monitoring inventory continuously
- **Optimal (s, Q) Determination**: Minimizing total costs

### Service Levels
- **P1 (Cycle Service Level)**: Probability of not stocking out during lead time
- **P2 (Fill Rate)**: Proportion of demand met from stock
- **P3 (Ready Rate)**: Proportion of time inventory is positive
- **Trade-offs**: Understanding service level vs. cost

### Safety Stock
- **Definition**: Extra inventory to protect against uncertainty
- **Calculation**: Using z-scores and demand variability
- **Lead Time Variability**: Handling uncertain lead times
- **Demand Variability**: Incorporating demand uncertainty

### Cost Analysis
- **Holding Cost**: Inventory carrying costs
- **Ordering Cost**: Fixed costs per order
- **Shortage Cost**: Costs of stockouts
- **Total Cost Minimization**: Finding optimal policies

### Advanced Topics
- **Loss Function L(z)**: Expected shortage for normal distributions
- **Grace Period Modeling**: Lead time and order placement logic
- **Managerial Interpretation**: Translating math into business decisions
- **Sensitivity Analysis**: How policies change with parameter variations

## Tips for Effective Learning

### 1. Start with Concepts

Ask about the underlying theory before jumping to calculations:
- "What is the difference between P1 and P2 service levels?"
- "Why do we use a loss function in safety stock calculations?"

### 2. Work Through Problems Systematically

Don't ask for complete solutions. Instead:
- Ask about the first step
- Understand the reasoning
- Ask about the next step
- Write your own code

### 3. Use the AI as a Tutor

The AI is designed to guide your thinking:
- It will explain concepts clearly
- It will suggest approaches
- It will help you understand errors
- It will NOT solve problems for you

### 4. Verify Your Understanding

After getting guidance:
- Implement the approach yourself
- Test with simple examples
- Ask follow-up questions if confused
- Compare your results with the AI's explanation

### 5. Explore Variations

Once you understand the base case:
- "What if demand follows a different distribution?"
- "How would the optimal (s,Q) change if holding costs doubled?"
- "What if lead time is variable instead of fixed?"

## Managing Sessions

### Multiple Sessions

Create separate sessions for:
- Different assignments
- Different problem scenarios
- Exploring variations of the same problem

**To create a new session:**
1. Click **"New Session"** in the header
2. Start uploading a new PDF or continue with previous context

### Conversation History

Each session maintains:
- All messages (user and AI)
- Uploaded documents
- Full conversation context

The AI remembers previous messages in the same session, so you can:
- Ask follow-up questions
- Reference earlier explanations
- Build on previous discussions

## Best Practices

### DO:

✓ Upload your actual assignment PDF
✓ Ask specific questions about concepts
✓ Request explanations before solutions
✓ Work through problems step-by-step
✓ Verify your understanding with follow-up questions
✓ Explore variations and edge cases
✓ Write your own code based on guidance

### DON'T:

✗ Ask for complete problem solutions
✗ Upload unrelated documents
✗ Expect the AI to do your homework
✗ Ignore the reasoning and just copy code
✗ Ask the same question repeatedly without trying first
✗ Assume the AI is always correct (verify results!)

## Common Questions

### Q: Will the AI solve my homework for me?

**A:** No. The AI is designed to guide your thinking and help you understand concepts. It will explain approaches and provide code examples, but it won't solve complete problems. This respects academic integrity and helps you develop real problem-solving skills.

### Q: Can I upload multiple PDFs in one session?

**A:** Currently, one PDF per session is supported. Create a new session if you need to work with different documents.

### Q: What if the AI gives me incorrect information?

**A:** The AI is a guide, not a replacement for your textbook or instructor. Always verify important information:
- Check against your course materials
- Test code with simple examples
- Ask your instructor if you're unsure
- Report significant errors to help improve the system

### Q: How long does the AI take to respond?

**A:** Typically 10-30 seconds, depending on:
- Question complexity
- Document size
- Server load
- Network speed

### Q: Can I share my session with classmates?

**A:** Sessions are private to your account. Each student should create their own session. You can discuss approaches with classmates, but each should work through problems independently.

### Q: What if I get an error message?

**A:** Common issues:

| Error | Solution |
|-------|----------|
| "File must be a PDF" | Ensure the file is actually a PDF |
| "File size exceeds limit" | Reduce file size (max 50MB) |
| "Session not found" | Refresh the page and try again |
| "Error generating response" | The AI service may be temporarily unavailable; try again |

## Academic Integrity

This tool is designed to **support learning**, not replace it:

- **Use it to understand concepts**, not to avoid thinking
- **Ask for guidance**, not complete solutions
- **Verify information** against your course materials
- **Write your own code** based on AI suggestions
- **Cite the AI** if you use its explanations in your work
- **Respect your instructor's policies** on AI tool usage

## Getting Help

If you encounter:
- **Technical issues**: Refresh the page or clear your browser cache
- **Conceptual confusion**: Ask follow-up questions with more context
- **Unexpected behavior**: Document the issue and report it

## Learning Outcomes

By using this chatbot effectively, you should be able to:

1. **Understand** inventory management concepts and theory
2. **Apply** (s,Q) systems to realistic business scenarios
3. **Calculate** service levels, safety stock, and optimal policies
4. **Implement** inventory models in Python
5. **Interpret** results in practical business terms
6. **Analyze** trade-offs between service and cost
7. **Problem-solve** independently using learned concepts

## Next Steps

1. **Sign in** to your account
2. **Upload** your first lab assignment
3. **Ask** a conceptual question about the topic
4. **Work through** the problem step-by-step with AI guidance
5. **Implement** your solution in code
6. **Verify** your results and ask follow-up questions
7. **Explore** variations to deepen understanding

---

**Remember:** This tool is most effective when you engage actively with the material. The AI is your guide, but you are the one doing the learning.

**Good luck with your inventory management studies!**

---

**Last Updated:** December 2025
**Version:** 1.0.0
