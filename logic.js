/**
 * PythonLab Core Domain Data, Gamification Rules, Simulators & Mini Python Engine
 * Pure ES6+ Vanilla JavaScript — Zero external dependencies.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.PythonLabLogic = api;
  if (typeof window !== 'undefined' && root === window) {
    root.updateSoundToggleUI = api.updateSoundToggleUI;
    root.saveProgress = api.saveProgress;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const STORAGE_KEY = 'pythonlab_state_v1';
  const PROGRESS_STORAGE_KEY = 'pythonlab_progress_v1';
  const SOUND_STORAGE_KEY = 'soundEnabled';
  const MAX_HEARTS = 5;

  const SOUND_SPEAKER_PATH = 'M11 5L6 9H2v6h4l5 4V5z';
  const SOUND_WAVES_PATH = 'M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14';
  const SOUND_MUTE_PATH = 'M22 9l-6 6M16 9l6 6';

  const LEVELS = [
    { level: 1, title: 'Python Beginner', minXp: 0, maxXp: 149 },
    { level: 2, title: 'Python Explorer', minXp: 150, maxXp: 349 },
    { level: 3, title: 'Python Adventurer', minXp: 350, maxXp: 649 },
    { level: 4, title: 'Python Master', minXp: 650, maxXp: 1099 },
    { level: 5, title: 'Code Legend', minXp: 1100, maxXp: Infinity },
  ];

  const AVATAR_PROFILES = [
    { id: 'hoodie', emoji: '🐍', label: 'Pybie', role: 'Curious Coder' },
    { id: 'wizard', emoji: '🧙', label: 'Wizard', role: 'Logic Mage' },
    { id: 'cyber', emoji: '🤖', label: 'Cyber Bot', role: 'Loop Builder' },
    { id: 'star', emoji: '⭐', label: 'Star', role: 'Fast Learner' },
    { id: 'fox', emoji: '🦊', label: 'Swift Fox', role: 'Clever Solver' },
    { id: 'rocket', emoji: '🚀', label: 'Explorer', role: 'Sky Voyager' }
  ];

  const EXPERIENCE_LEVELS = [
    { id: 'beginner', label: 'New to Python' },
    { id: 'basics', label: 'Know Basics' },
    { id: 'refresher', label: 'Refresher' }
  ];

  const LIBRARY_STUDY_NOTES = {
    m8_l1: {
      summary: 'Booleans (True and False) represent truth values that let Python programs make decisions.',
      readTime: '2 min read',
      cardPrompt: 'What are Python’s two Boolean truth values, and why must you avoid putting quotes around them?',
      keyPoints: [
        'True and False must always start with a capital letter in Python.',
        'Comparison expressions like temperature > 25 automatically produce a Boolean value.',
        'You can store Booleans directly in variables like is_sunny = True.'
      ],
      tip: 'Do not put quotes around True or False—writing "True" creates a string instead of a Boolean.'
    },
    m8_l2: {
      summary: 'Use the if keyword followed by a condition and colon (:) to run indented code selectively.',
      readTime: '2 min read',
      cardPrompt: 'Which two formatting rules tell Python where an if statement starts and which lines belong inside its body?',
      keyPoints: [
        'Always end the if condition line with a colon (:).',
        'Every line inside the if block must be indented consistently (4 spaces by convention).',
        'If the condition evaluates to False, Python skips the indented block completely.'
      ],
      tip: 'Forgetting the colon or mixing tabs and spaces is the most common beginner syntax mistake.'
    },
    m8_l3: {
      summary: 'Pair if with else to define an explicit fallback block whenever the condition is False.',
      readTime: '2 min read',
      cardPrompt: 'Can both the if block and the else block run in the same execution, and does else take a condition?',
      keyPoints: [
        'Exactly one of the two branches (if or else) will execute—never both.',
        'else: never takes a condition of its own; it catches every remaining False case.',
        'The else: line must align vertically with its matching if line.'
      ],
      tip: 'Read if-else aloud as: "If this is true, do A; otherwise, do B."'
    },
    m8_l4: {
      summary: 'Chain multiple mutually exclusive conditions cleanly from top to bottom using elif.',
      readTime: '3 min read',
      cardPrompt: 'In what order does Python evaluate an if-elif-else ladder, and what happens after the first True match?',
      keyPoints: [
        'Python evaluates if and each elif strictly in top-to-bottom order.',
        'As soon as one condition evaluates to True, its block runs and all later elif/else blocks are skipped.',
        'Order matters: test the strictest or highest threshold first (e.g., >= 30 before >= 20).'
      ],
      tip: 'You can include as many elif branches as your logic requires, with one optional else at the end.'
    },
    m8_l5: {
      summary: 'Place an if statement inside another if block to evaluate multi-step requirements.',
      readTime: '3 min read',
      cardPrompt: 'When is an inner nested if statement evaluated, and how much indentation does it need?',
      keyPoints: [
        'The inner condition is only checked when the outer condition is True.',
        'Each nested level adds another 4 spaces of indentation.',
        'Deeply nested ifs can often be simplified later with the logical "and" operator.'
      ],
      tip: 'Count indentation levels carefully so each inner else attaches to the intended inner if.'
    },
    m8_l6: {
      summary: 'Compare numbers and strings using ==, !=, >, <, >=, and <= operators.',
      readTime: '2 min read',
      cardPrompt: 'What is the conceptual difference between = and == in Python, and what does != check?',
      keyPoints: [
        'Use == (double equals) to compare equality; single = assigns a variable.',
        '!= checks "not equal to" and returns True when values differ.',
        '>= and <= include the boundary value itself (7 >= 7 is True).'
      ],
      tip: 'Writing if x = 5: instead of if x == 5: causes a SyntaxError in Python.'
    },
    m8_l7: {
      summary: 'Combine multiple Boolean checks into one condition with and, or, and not.',
      readTime: '3 min read',
      cardPrompt: 'How do Python’s three logical operators (and, or, not) decide the final Boolean result?',
      keyPoints: [
        '"and" returns True only if BOTH left and right conditions are True.',
        '"or" returns True if AT LEAST ONE condition is True.',
        '"not" flips True to False and False to True.'
      ],
      tip: 'Use parentheses when mixing "and" and "or" so your grouping stays crystal clear.'
    },
    m8_l8: {
      summary: 'See how if-else statements translate into Start, Diamond Decision, and YES/NO branches.',
      readTime: '2 min read',
      cardPrompt: 'What do diamond nodes represent in a program flowchart, and how many branches run per pass?',
      keyPoints: [
        'Oval/pill nodes mark Start and End; diamond nodes represent True/False condition checks.',
        'Only one arrow leaves a diamond per run—either YES (True) or NO (False).',
        'Flowcharts help you verify edge cases (like age == 18) before writing longer programs.'
      ],
      tip: 'Try testing boundary numbers like 17, 18, and 19 in the Decision Flowchart Simulator.'
    },
    m8_l9: {
      summary: 'Bring together comparisons, logical operators, and elif ladders in real decision trees.',
      readTime: '3 min read',
      cardPrompt: 'How do you write a numeric range check like "between 10 and 20 inclusive" cleanly in Python?',
      keyPoints: [
        'Compound conditions like temp > 20 and not is_raining express real-world rules concisely.',
        'Range checks in Python require two comparisons joined by and: num >= 10 and num <= 20.',
        'Trace complex chains line by line by substituting actual variable values.'
      ],
      tip: 'When debugging an if-elif chain, print the input variables right before the if statement.'
    },
    m9_l1: {
      summary: 'Understand how loops automate repeated actions without duplicating lines of code.',
      readTime: '2 min read',
      cardPrompt: 'What is one iteration of a loop, and when does Python move to unindented code below the loop?',
      keyPoints: [
        'A single pass through the loop body is called an iteration.',
        'for loops run a known number of times over a sequence like range(3).',
        'When all iterations finish, Python continues with the next unindented line below the loop.'
      ],
      tip: 'Everything indented under the for line repeats on every iteration.'
    },
    m9_l2: {
      summary: 'Apply the DRY (Don’t Repeat Yourself) principle using loops instead of copy-pasting.',
      readTime: '2 min read',
      cardPrompt: 'Why does the DRY (Don’t Repeat Yourself) principle favor loops over copy-pasted statements?',
      keyPoints: [
        'Loops shrink 100 repetitive print statements down to 2 clean lines.',
        'Updating loop logic in one place updates every iteration automatically.',
        'range(1, 6) generates 1 through 5, making human-friendly numbering easy.'
      ],
      tip: 'If you find yourself copying and pasting the same code more than twice, a loop can simplify it.'
    },
    m9_l3: {
      summary: 'Learn the syntax of Python’s for loop and how the loop variable updates each cycle.',
      readTime: '2 min read',
      cardPrompt: 'What starting value does range(n) use by default, and how does the loop variable update on each cycle?',
      keyPoints: [
        'Syntax: for variable in sequence: followed by an indented body.',
        'range(4) starts at 0 by default and yields 0, 1, 2, 3.',
        'The loop variable (like i) automatically updates to the next item on every turn.'
      ],
      tip: 'Give loop variables meaningful names like score, name, or step whenever possible.'
    },
    m9_l4: {
      summary: 'Master range(start, stop, step) to count up, skip numbers, or count backwards.',
      readTime: '3 min read',
      cardPrompt: 'In range(start, stop, step), which boundary is excluded, and how do you count backwards?',
      keyPoints: [
        'start is inclusive (included), while stop is always exclusive (stopped right before).',
        'step controls how much is added each turn (default is 1).',
        'A negative step like range(5, 0, -1) counts backwards from 5 down to 1.'
      ],
      tip: 'Remember: range(2, 10, 2) stops at 8 because 10 is excluded.'
    },
    m9_l5: {
      summary: 'Iterate directly over elements in a Python list without managing index counters.',
      readTime: '2 min read',
      cardPrompt: 'What happens when a for loop iterates over an empty list [], and why prefer direct list iteration?',
      keyPoints: [
        'for fruit in fruits: visits each element in order from index 0 to the end.',
        'A loop over an empty list [] runs 0 times without raising an error.',
        'Direct iteration is cleaner and less error-prone than manual index tracking.'
      ],
      tip: 'Avoid adding or removing items from a list while looping directly over that same list.'
    },
    m9_l6: {
      summary: 'Loop character by character through any string from left to right.',
      readTime: '2 min read',
      cardPrompt: 'When iterating over a string with a for loop, do spaces and punctuation count as iterations?',
      keyPoints: [
        'Strings are ordered sequences of characters, just like lists of single letters.',
        'Spaces and punctuation inside a string also count as characters in the loop.',
        'The number of iterations equals len(word).'
      ],
      tip: 'Combining string loops with if conditions lets you count vowels, digits, or symbols easily.'
    },
    m9_l7: {
      summary: 'Nest one loop inside another to build 2D grids, coordinates, and multiplication tables.',
      readTime: '3 min read',
      cardPrompt: 'In a nested loop, how many times does the inner loop execute for each step of the outer loop?',
      keyPoints: [
        'For every 1 step of the outer loop, the inner loop runs all of its steps from start to finish.',
        'Total iterations equal outer_count × inner_count.',
        'Inner loop variables should have a different name (row and col, or i and j).'
      ],
      tip: 'Think of a clock: the minute hand completes a full 60-step cycle for every 1 step of the hour hand.'
    },
    m9_l8: {
      summary: 'Trace loop variable state visually across each iteration of range(start, stop, step).',
      readTime: '2 min read',
      cardPrompt: 'How does tracing the loop variable at every step help prevent off-by-one bugs?',
      keyPoints: [
        'Visualizing each step confirms why counting begins at start and stops before stop.',
        'Changing step from 1 to 2 halves the number of values visited.',
        'Tracking output alongside variable i helps catch off-by-one bugs early.'
      ],
      tip: 'Open the For-Loop Visualizer Lab to step backward and forward through any range.'
    },
    m9_l9: {
      summary: 'Use accumulator variables with for loops to compute running totals and counts.',
      readTime: '3 min read',
      cardPrompt: 'Why must an accumulator variable (like total = 0) be initialized before the loop starts rather than inside it?',
      keyPoints: [
        'Initialize an accumulator like total = 0 BEFORE the loop starts—never inside it.',
        'Inside the loop, update it with total += n on each iteration.',
        'Print the final total after the loop finishes (unindented).'
      ],
      tip: 'If total = 0 is accidentally placed inside the loop, it resets every iteration!'
    },
    m10_l1: {
      summary: 'Meet Python’s three loop control statements: break, continue, and pass.',
      readTime: '2 min read',
      cardPrompt: 'How do break, continue, and pass differ in how they affect loop execution?',
      keyPoints: [
        'break exits the entire loop immediately.',
        'continue skips the rest of the current iteration and jumps to the next item.',
        'pass does nothing at all—it keeps an empty block syntactically valid.'
      ],
      tip: 'You usually pair break or continue with an if condition inside the loop.'
    },
    m10_l2: {
      summary: 'Stop a loop early with break as soon as a target condition is satisfied.',
      readTime: '2 min read',
      cardPrompt: 'In a nested loop, which loop does break exit—and what happens to code placed before vs after break?',
      keyPoints: [
        'break terminates the innermost loop immediately without running remaining iterations.',
        'Code placed BEFORE break in the same iteration still runs; code AFTER break does not.',
        'Great for search loops: stop scanning once you find what you need.'
      ],
      tip: 'In nested loops, break only exits the inner loop it sits inside—not the outer loop.'
    },
    m10_l3: {
      summary: 'Skip unwanted items cleanly using continue while keeping the loop running.',
      readTime: '2 min read',
      cardPrompt: 'When Python hits continue inside a loop, where does execution jump next?',
      keyPoints: [
        'continue jumps straight back to the loop header for the next item.',
        'Any lines below continue in the loop body are skipped for that turn only.',
        'Ideal for filtering out invalid inputs or specific values.'
      ],
      tip: 'Think of continue as pressing "Next Track"—the playlist keeps playing, just skipping this song.'
    },
    m10_l4: {
      summary: 'Use pass as a valid empty placeholder while sketching loops and conditionals.',
      readTime: '2 min read',
      cardPrompt: 'Why does Python need the pass statement instead of leaving an if or for block completely empty?',
      keyPoints: [
        'Python raises an IndentationError if an if or for block has no statements inside.',
        'pass executes as a no-op and lets execution move to the next line normally.',
        'Unlike break or continue, pass never alters loop flow.'
      ],
      tip: 'Use pass when outlining code structure first, then replace it with real logic later.'
    },
    m10_l5: {
      summary: 'Compare break and continue side by side so you always pick the right control flow.',
      readTime: '3 min read',
      cardPrompt: 'When should you choose continue instead of break inside a loop that filters items?',
      keyPoints: [
        'break = Stop the whole loop right now.',
        'continue = Skip only this item, keep looping over the rest.',
        'Combining both inside one loop lets you filter items and set an early stop limit.'
      ],
      tip: 'Trace each value in order (1, 2, 3...) and ask: does it hit continue, break, or reach print?'
    },
    m10_l6: {
      summary: 'See how break, continue, and pass solve real problems in games, filters, and data validation.',
      readTime: '3 min read',
      cardPrompt: 'Match each real-world task—cleaning invalid records, ending a game at 0 health, and stubbing a branch—to its loop control keyword.',
      keyPoints: [
        'Data cleaning loops use continue to skip corrupted or negative records.',
        'Game loops use break to end play immediately when health reaches 0.',
        'Feature stubs use pass so incomplete branches do not break running programs.'
      ],
      tip: 'Always verify whether invalid items should be skipped (continue) or halt processing (break).'
    },
    m10_l7: {
      summary: 'Observe Red, Yellow, and Green loop transitions under break, continue, pass, and normal mode.',
      readTime: '2 min read',
      cardPrompt: 'Looping over ["Red", "Yellow", "Green"] and printing at the bottom: what prints if Yellow triggers break vs continue vs pass?',
      keyPoints: [
        'With break on Yellow, Red prints and the loop halts before Yellow and Green.',
        'With continue on Yellow, Red and Green print while Yellow is skipped.',
        'With pass on Yellow, all three lights print in order.'
      ],
      tip: 'Use the Traffic Light Loop Simulator to compare all four control modes visually.'
    },
    m10_l8: {
      summary: 'Synthesize string iteration, conditionals, continue, and break in one cohesive pattern.',
      readTime: '3 min read',
      cardPrompt: 'Why does the order of multiple if checks inside a loop matter when combining continue and break?',
      keyPoints: [
        'Order of if checks inside a loop determines which control statement triggers first.',
        'String loops paired with break stop scanning as soon as a sentinel character appears.',
        'Combining if/elif/else, range(), and loop control unlocks most everyday Python scripts.'
      ],
      tip: 'Experiment in the Python Playground by tweaking conditions and watching the console output.'
    }
  };

  const MODULES = [
    {
      id: 'mod08',
      number: '08',
      title: 'Conditional Statements',
      subtitle: 'Make smart decisions in code using if, elif, else & logic.',
      simulatorId: 'flowchart',
      simulatorLabel: 'Decision Flowchart Simulator',
      accent: '#22C55E',
      lessons: [
        {
          id: 'm8_l1',
          order: 1,
          title: 'Introduction to Conditions',
          shortTitle: 'Intro to Conditions',
          type: 'lesson',
          mascotLine: 'Conditions let your program choose paths like a crossroads!',
          explanation: 'In Python, a condition is an expression that evaluates to either True or False (called a Boolean). Programs use conditions to decide which block of code should run.',
          code: 'is_sunny = True\ntemperature = 28\nprint(temperature > 25)',
          questions: [
            {
              prompt: 'What will print(temperature > 25) output when temperature = 28?',
              options: ['True', 'False', '28'],
              correctIndex: 0,
              hint: 'Check whether 28 is strictly greater than 25.',
              explanation: 'Since 28 is greater than 25, the comparison evaluates to the Boolean value True.'
            },
            {
              prompt: 'What data type are True and False in Python?',
              options: ['Integer', 'String', 'Boolean'],
              correctIndex: 2,
              hint: 'Named after mathematician George Boole.',
              explanation: 'True and False are Boolean (bool) values used to control program decisions.'
            },
            {
              prompt: 'What does print(10 < 5) display?',
              options: ['True', 'False', '10'],
              correctIndex: 1,
              hint: 'Is 10 smaller than 5?',
              explanation: '10 is not less than 5, so 10 < 5 evaluates to False.'
            }
          ]
        },
        {
          id: 'm8_l2',
          order: 2,
          title: 'If Statement',
          shortTitle: 'If Statement',
          type: 'lesson',
          mascotLine: "Let's understand the if statement!",
          explanation: 'An if statement allows Python to execute indented code only when a condition is True. Always end the if line with a colon (:) and indent the body by 4 spaces.',
          code: 'age = 20\nif age >= 18:\n    print("Adult")',
          questions: [
            {
              prompt: 'What will happen if age = 20?',
              options: ['Adult', 'Minor', 'Error'],
              correctIndex: 0,
              hint: 'Evaluate 20 >= 18. Is it True or False?',
              explanation: 'Because 20 >= 18 is True, Python runs the indented print("Adult") line.'
            },
            {
              prompt: 'Which symbol must appear at the end of an if condition line?',
              options: ['Semicolon (;)', 'Colon (:)', 'Period (.)'],
              correctIndex: 1,
              hint: 'Look right after age >= 18 in the example.',
              explanation: 'Python uses a colon (:) to start an indented code block after an if condition.'
            },
            {
              prompt: 'How does Python know which lines belong inside an if block?',
              options: ['Curly braces {}', 'Indentation (spaces)', 'Parentheses ()'],
              correctIndex: 1,
              hint: 'Notice the 4 spaces before print("Adult").',
              explanation: 'Python uses consistent indentation (typically 4 spaces) to group statements inside an if block.'
            }
          ]
        },
        {
          id: 'm8_l3',
          order: 3,
          title: 'If-Else Statement',
          shortTitle: 'If-Else',
          type: 'lesson',
          mascotLine: 'When if is False, else catches the fallback path!',
          explanation: 'An if-else statement gives Python two mutually exclusive branches: one runs when the condition is True, and the else block runs whenever it is False.',
          code: 'score = 45\nif score >= 50:\n    print("Passed")\nelse:\n    print("Try Again")',
          questions: [
            {
              prompt: 'What does this code print when score = 45?',
              options: ['Passed', 'Try Again', 'Nothing'],
              correctIndex: 1,
              hint: '45 >= 50 is False, so Python jumps to the else block.',
              explanation: 'Since 45 is less than 50, the if condition is False and the else block prints "Try Again".'
            },
            {
              prompt: 'Can both the if block and the else block run in the same check?',
              options: ['Yes, always', 'Only when score is 50', 'No, only one branch executes'],
              correctIndex: 2,
              hint: 'if and else represent two opposite outcomes.',
              explanation: 'In an if-else statement, exactly one of the two branches runs based on the condition.'
            },
            {
              prompt: 'Does an else: line take its own condition?',
              options: ['No, else catches all remaining False cases', 'Yes, always', 'Only for numbers'],
              correctIndex: 0,
              hint: 'Look at "else:" in the example — nothing is written between else and the colon.',
              explanation: 'else has no condition of its own; it runs automatically whenever the if condition is False.'
            }
          ]
        },
        {
          id: 'm8_l4',
          order: 4,
          title: 'If-Elif-Else',
          shortTitle: 'If-Elif-Else',
          type: 'lesson',
          mascotLine: 'Use elif when you have 3 or more possible outcomes!',
          explanation: 'Short for "else if", elif lets you test multiple conditions in order from top to bottom. Python runs the first True branch and skips the rest.',
          code: 'temp = 22\nif temp >= 30:\n    print("Hot")\nelif temp >= 20:\n    print("Warm")\nelse:\n    print("Cool")',
          questions: [
            {
              prompt: 'What is printed when temp = 22?',
              options: ['Hot', 'Warm', 'Cool'],
              correctIndex: 1,
              hint: '22 >= 30 is False, so Python checks the elif: 22 >= 20.',
              explanation: '22 >= 30 is False, then 22 >= 20 is True, so Python prints "Warm" and skips else.'
            },
            {
              prompt: 'How many elif blocks can follow an if statement?',
              options: ['Only one', 'At most two', 'As many as needed'],
              correctIndex: 2,
              hint: 'Think of grading scales (A, B, C, D, F).',
              explanation: 'You can chain as many elif clauses as your logic requires between if and else.'
            },
            {
              prompt: 'If both if and elif conditions are True, which block runs?',
              options: ['Both blocks run', 'Only the first True block (if)', 'Only the last block'],
              correctIndex: 1,
              hint: 'Python checks from top to bottom and stops at the first match.',
              explanation: 'An if-elif-else chain stops checking as soon as the first True condition is found.'
            }
          ]
        },
        {
          id: 'm8_l5',
          order: 5,
          title: 'Nested Conditions',
          shortTitle: 'Nested Conditions',
          type: 'lesson',
          mascotLine: 'You can place an if inside another if for multi-step checks!',
          explanation: 'A nested conditional is an if statement placed inside the indented block of an outer if. The inner condition is checked only if the outer condition is True.',
          code: 'has_ticket = True\nage = 16\nif has_ticket:\n    if age >= 18:\n        print("VIP Entry")\n    else:\n        print("Standard Entry")',
          questions: [
            {
              prompt: 'What will this code output?',
              options: ['VIP Entry', 'Standard Entry', 'No output'],
              correctIndex: 1,
              hint: 'has_ticket is True, so enter the outer if, then check age >= 18.',
              explanation: 'has_ticket is True, and 16 >= 18 is False, so the inner else prints "Standard Entry".'
            },
            {
              prompt: 'What happens if has_ticket = False in the code above?',
              options: ['Prints Standard Entry', 'Prints VIP Entry', 'Nothing is printed'],
              correctIndex: 2,
              hint: 'If the outer if is False, is the inner if checked?',
              explanation: 'Because the outer if has no else and has_ticket is False, the inner block is skipped completely.'
            },
            {
              prompt: 'How many spaces is the inner print("VIP Entry") indented?',
              options: ['4 spaces', '8 spaces (two levels)', '2 spaces'],
              correctIndex: 1,
              hint: 'Outer if adds 4 spaces, inner if adds 4 more.',
              explanation: 'Each nested block adds another level of indentation (4 + 4 = 8 spaces).'
            }
          ]
        },
        {
          id: 'm8_l6',
          order: 6,
          title: 'Comparison Operators',
          shortTitle: 'Comparisons',
          type: 'lesson',
          mascotLine: 'Double equals == checks equality; single = assigns a value!',
          explanation: 'Python provides 6 comparison operators: == (equal), != (not equal), > (greater than), < (less than), >= (greater or equal), and <= (less or equal).',
          code: 'lives = 3\nif lives != 0:\n    print("Keep playing!")',
          questions: [
            {
              prompt: 'Which operator checks whether two values are equal in Python?',
              options: ['=', '==', '==='],
              correctIndex: 1,
              hint: 'One equals sign stores a variable; two compare values.',
              explanation: 'The == operator tests equality, whereas = assigns a value to a variable.'
            },
            {
              prompt: 'What does 10 != 10 evaluate to?',
              options: ['True', 'False', 'None'],
              correctIndex: 1,
              hint: '!= means "not equal to".',
              explanation: '10 is equal to 10, so "10 is not equal to 10" is False.'
            },
            {
              prompt: 'What is the result of 7 >= 7?',
              options: ['True', 'False', 'Error'],
              correctIndex: 0,
              hint: '>= means greater than OR equal to.',
              explanation: 'Since 7 equals 7, "greater than or equal to" evaluates to True.'
            }
          ]
        },
        {
          id: 'm8_l7',
          order: 7,
          title: 'Logical Operators',
          shortTitle: 'Logical Ops',
          type: 'lesson',
          mascotLine: 'Combine conditions cleanly with and, or, and not!',
          explanation: 'Use "and" when BOTH conditions must be True, "or" when AT LEAST ONE must be True, and "not" to flip True to False (and vice versa).',
          code: 'xp = 120\nstreak = 5\nif xp >= 100 and streak >= 3:\n    print("Badge Unlocked!")',
          questions: [
            {
              prompt: 'If xp = 80 and streak = 5, what happens in the code above?',
              options: ['Prints Badge Unlocked!', 'Nothing prints', 'SyntaxError'],
              correctIndex: 1,
              hint: '"and" requires BOTH sides to be True.',
              explanation: 'xp >= 100 is False, so the combined "and" expression evaluates to False.'
            },
            {
              prompt: 'What does not False evaluate to?',
              options: ['False', 'True', '0'],
              correctIndex: 1,
              hint: '"not" reverses a Boolean value.',
              explanation: 'Applying "not" to False flips it to True.'
            },
            {
              prompt: 'What does True or False evaluate to?',
              options: ['False', 'True', 'None'],
              correctIndex: 1,
              hint: '"or" only needs ONE side to be True.',
              explanation: 'Because the left side is True, the "or" expression evaluates to True.'
            }
          ]
        },
        {
          id: 'm8_l8',
          order: 8,
          title: 'Decision Flowchart Lab',
          shortTitle: 'Flowchart Lab',
          type: 'simulator',
          simulatorTarget: 'flowchart',
          mascotLine: 'Trace every branch visually with the Decision Flowchart Simulator!',
          explanation: 'Flowcharts turn code conditions into visual decision diamonds. When a condition is True, execution glows down the YES branch; when False, it takes the NO branch.',
          code: 'age = 20\nif age >= 18:\n    print("Eligible")\nelse:\n    print("Not Eligible")',
          questions: [
            {
              prompt: 'In the Decision Flowchart, which shape represents the condition check (age >= 18?)?',
              options: ['Diamond', 'Oval', 'Arrow'],
              correctIndex: 0,
              hint: 'Decision branches always split out from a diamond.',
              explanation: 'Standard flowcharts use a diamond node for branching True/False conditions.'
            },
            {
              prompt: 'If age = 17, which branch lights up in the flowchart?',
              options: ['YES -> Eligible', 'NO -> Not Eligible', 'Both branches'],
              correctIndex: 1,
              hint: 'Check 17 >= 18.',
              explanation: '17 >= 18 is False, so execution follows the NO branch to print "Not Eligible".'
            },
            {
              prompt: 'If age = 18, which branch runs?',
              options: ['YES -> Eligible', 'NO -> Not Eligible', 'Neither'],
              correctIndex: 0,
              hint: 'Does 18 >= 18 evaluate to True?',
              explanation: '18 is greater than or equal to 18, so the YES branch executes.'
            }
          ]
        },
        {
          id: 'm8_l9',
          order: 9,
          title: 'Module 08 Boss Challenge',
          shortTitle: 'Boss Challenge',
          type: 'bonus',
          mascotLine: 'Final test for Conditional Statements — you got this!',
          explanation: 'Combine comparisons, elif chains, and logical operators to solve real decision puzzles without a single bug.',
          code: 'temp = 15\nis_raining = True\nif temp > 20 and not is_raining:\n    print("Park")\nelif is_raining:\n    print("Umbrella")\nelse:\n    print("Jacket")',
          questions: [
            {
              prompt: 'What does the boss snippet print?',
              options: ['Park', 'Umbrella', 'Jacket'],
              correctIndex: 1,
              hint: 'First condition is False because temp is 15 and is_raining is True. Check elif!',
              explanation: 'The first if fails, then elif is_raining is True, so it prints "Umbrella".'
            },
            {
              prompt: 'Which expression checks if num is between 10 and 20 inclusive?',
              options: ['num > 10 or num < 20', 'num >= 10 and num <= 20', 'num == 10 and 20'],
              correctIndex: 1,
              hint: 'Inclusive means 10 and 20 are allowed, and both bounds must hold.',
              explanation: 'num >= 10 and num <= 20 ensures num is at least 10 and at most 20.'
            },
            {
              prompt: 'If temp = 25 and is_raining = False, what does the boss snippet print?',
              options: ['Park', 'Umbrella', 'Jacket'],
              correctIndex: 0,
              hint: 'temp > 20 is True and not False is True.',
              explanation: 'Both parts of the first if condition are True, so it prints "Park".'
            }
          ]
        }
      ]
    },
    {
      id: 'mod09',
      number: '09',
      title: 'Loops in Python',
      subtitle: 'Automate repetitive tasks effortlessly with for loops & range.',
      simulatorId: 'forloop',
      simulatorLabel: 'For-Loop Visualizer',
      accent: '#7C3AED',
      lessons: [
        {
          id: 'm9_l1',
          order: 1,
          title: 'What Are Loops?',
          shortTitle: 'What Are Loops?',
          type: 'lesson',
          mascotLine: 'Welcome to Loops! Let Python repeat work for you!',
          explanation: 'A loop is a control structure that repeats a block of code multiple times automatically. Each pass through the loop is called an iteration.',
          code: 'for step in range(3):\n    print("Jump!")',
          questions: [
            {
              prompt: 'How many times will "Jump!" be printed?',
              options: ['1 time', '3 times', '4 times'],
              correctIndex: 1,
              hint: 'range(3) creates 3 iterations: 0, 1, and 2.',
              explanation: 'range(3) runs the loop body 3 times, printing "Jump!" on each iteration.'
            },
            {
              prompt: 'What is a single repetition inside a loop called?',
              options: ['An iteration', 'A variable', 'A syntax'],
              correctIndex: 0,
              hint: 'Starts with "iter...".',
              explanation: 'Each cycle through the loop body is known as an iteration.'
            },
            {
              prompt: 'What happens after the last iteration of a for loop finishes?',
              options: ['It repeats forever', 'Execution continues after the loop', 'Python crashes'],
              correctIndex: 1,
              hint: 'A for loop ends naturally once all items are visited.',
              explanation: 'When the sequence ends, Python moves on to the code after the loop.'
            }
          ]
        },
        {
          id: 'm9_l2',
          order: 2,
          title: 'Why Loops Are Needed',
          shortTitle: 'Why Loops Matter',
          type: 'lesson',
          mascotLine: 'Why write 100 print lines when 2 lines of Python can do it?',
          explanation: 'Loops eliminate copy-paste repetition (DRY: Don’t Repeat Yourself), reduce bugs, and let your code handle data of any size—from 5 items to 5 million.',
          code: '# Instead of 5 print statements:\nfor n in range(1, 6):\n    print("Level", n)',
          questions: [
            {
              prompt: 'What is the biggest benefit of using a loop over copy-pasting code?',
              options: ['Code becomes shorter and easier to maintain', 'Python runs slower', 'Variables stop working'],
              correctIndex: 0,
              hint: 'Think about updating 100 lines vs updating 1 loop.',
              explanation: 'Loops keep code concise, readable, and easy to change in a single place.'
            },
            {
              prompt: 'What is the final line printed by the code example?',
              options: ['Level 4', 'Level 5', 'Level 6'],
              correctIndex: 1,
              hint: 'range(1, 6) stops right before 6.',
              explanation: 'range(1, 6) generates 1, 2, 3, 4, 5, so the final line is "Level 5".'
            },
            {
              prompt: 'If you want to print "Level 1" through "Level 10", what range should you use?',
              options: ['range(1, 10)', 'range(1, 11)', 'range(0, 10)'],
              correctIndex: 1,
              hint: 'Remember the stop value is exclusive!',
              explanation: 'range(1, 11) starts at 1 and stops right before 11, giving 1 through 10.'
            }
          ]
        },
        {
          id: 'm9_l3',
          order: 3,
          title: 'For Loop',
          shortTitle: 'For Loop',
          type: 'lesson',
          mascotLine: 'The for loop walks through items one by one!',
          explanation: 'A Python for loop assigns each value from a sequence to a loop variable, runs the indented body, and moves to the next item until the sequence finishes.',
          code: 'for i in range(4):\n    print(i)',
          questions: [
            {
              prompt: 'What does for i in range(4): print(i) output?',
              options: ['1, 2, 3, 4', '0, 1, 2, 3', '0, 1, 2, 3, 4'],
              correctIndex: 1,
              hint: 'Python counting in range(4) starts at 0 and stops before 4.',
              explanation: 'range(4) yields 0, 1, 2, 3.'
            },
            {
              prompt: 'What is "i" in for i in range(4):?',
              options: ['A loop variable holding the current value', 'A fixed keyword', 'An error'],
              correctIndex: 0,
              hint: 'You can name it i, num, item, or anything valid.',
              explanation: 'i is the loop variable updated automatically on each iteration.'
            },
            {
              prompt: 'What value does i hold on the very first iteration of for i in range(4):?',
              options: ['1', '0', '4'],
              correctIndex: 1,
              hint: 'range(4) starts counting from zero by default.',
              explanation: 'When only one argument is given to range(), counting always starts at 0.'
            }
          ]
        },
        {
          id: 'm9_l4',
          order: 4,
          title: 'Range Function',
          shortTitle: 'Range Function',
          type: 'lesson',
          mascotLine: 'range(start, stop, step) gives you total control over numbers!',
          explanation: 'range() accepts up to 3 arguments: start (inclusive, default 0), stop (exclusive, required), and step (increment, default 1).',
          code: 'for x in range(2, 10, 2):\n    print(x)',
          questions: [
            {
              prompt: 'Which numbers does range(2, 10, 2) produce?',
              options: ['2, 4, 6, 8', '2, 4, 6, 8, 10', '2, 3, 4, 5'],
              correctIndex: 0,
              hint: 'Start at 2, step by 2, and stop BEFORE 10.',
              explanation: 'Because stop (10) is exclusive, the sequence is 2, 4, 6, 8.'
            },
            {
              prompt: 'Can range() count backwards using a negative step?',
              options: ['No, never', 'Yes, like range(5, 0, -1)', 'Only with strings'],
              correctIndex: 1,
              hint: 'Try step = -1 when start > stop.',
              explanation: 'A negative step such as range(5, 0, -1) counts down: 5, 4, 3, 2, 1.'
            },
            {
              prompt: 'How many numbers are in range(0, 10, 5)?',
              options: ['2 (0 and 5)', '3 (0, 5, 10)', '5'],
              correctIndex: 0,
              hint: '10 is the stop value, so it is excluded.',
              explanation: 'Starting at 0 and adding 5 gives 0 and 5; 10 is excluded.'
            }
          ]
        },
        {
          id: 'm9_l5',
          order: 5,
          title: 'Iterating Through Lists',
          shortTitle: 'Looping Lists',
          type: 'lesson',
          mascotLine: 'Lists and for loops are best friends in Python!',
          explanation: 'You can loop directly over every element in a Python list without needing index numbers.',
          code: 'fruits = ["Apple", "Mango", "Berry"]\nfor fruit in fruits:\n    print("Eat", fruit)',
          questions: [
            {
              prompt: 'What is the second line printed by the code above?',
              options: ['Eat Apple', 'Eat Mango', 'Eat Berry'],
              correctIndex: 1,
              hint: 'Iteration 1 is Apple, Iteration 2 is Mango.',
              explanation: 'On the second iteration, fruit holds "Mango", printing "Eat Mango".'
            },
            {
              prompt: 'How many times does the loop run for a list of 3 items?',
              options: ['2', '3', '4'],
              correctIndex: 1,
              hint: 'One iteration per element.',
              explanation: 'A for loop over a list runs once for each element in the list.'
            },
            {
              prompt: 'What happens if the list is empty ([])?',
              options: ['Loop runs 0 times', 'Loop runs 1 time', 'SyntaxError'],
              correctIndex: 0,
              hint: 'No elements means nothing to iterate over.',
              explanation: 'Looping over an empty list executes zero iterations and skips the body cleanly.'
            }
          ]
        },
        {
          id: 'm9_l6',
          order: 6,
          title: 'Iterating Through Strings',
          shortTitle: 'Looping Strings',
          type: 'lesson',
          mascotLine: 'Strings are sequences of characters—you can loop over them too!',
          explanation: 'When you loop over a string, Python visits one character at a time from left to right.',
          code: 'word = "PY"\nfor ch in word:\n    print(ch)',
          questions: [
            {
              prompt: 'What does looping over word = "PY" print?',
              options: ['P then Y', 'PY once', '0 then 1'],
              correctIndex: 0,
              hint: 'Each iteration grabs one letter.',
              explanation: 'First ch is "P", then ch is "Y", printing each character on its own line.'
            },
            {
              prompt: 'How many iterations will for c in "CODE": run?',
              options: ['3', '4', '5'],
              correctIndex: 1,
              hint: 'Count the letters in "CODE".',
              explanation: '"CODE" has 4 characters, so the loop executes 4 iterations.'
            },
            {
              prompt: 'What is the last character printed in for ch in "LAB": print(ch)?',
              options: ['L', 'A', 'B'],
              correctIndex: 2,
              hint: 'Python iterates from left to right.',
              explanation: 'The characters are visited in order: L, A, then B last.'
            }
          ]
        },
        {
          id: 'm9_l7',
          order: 7,
          title: 'Nested Loops',
          shortTitle: 'Nested Loops',
          type: 'lesson',
          mascotLine: 'A loop inside a loop builds grids, tables, and patterns!',
          explanation: 'In a nested loop, for every single iteration of the outer loop, the inner loop runs completely from start to finish.',
          code: 'for row in range(2):\n    for col in range(3):\n        print(row, col)',
          questions: [
            {
              prompt: 'How many total print() calls happen when outer runs 2 times and inner runs 3 times?',
              options: ['5', '6', '3'],
              correctIndex: 1,
              hint: 'Multiply outer iterations by inner iterations (2 × 3).',
              explanation: '2 outer iterations × 3 inner iterations = 6 total print() executions.'
            },
            {
              prompt: 'Which loop finishes all its steps first on each outer cycle?',
              options: ['The inner loop', 'The outer loop', 'Both stop together'],
              correctIndex: 0,
              hint: 'Think of a clock: minutes spin fully for each hour.',
              explanation: 'The inner loop completes all its iterations before the outer loop advances once.'
            },
            {
              prompt: 'In the code above, what is the very first (row, col) pair printed?',
              options: ['(1, 1)', '(0, 0)', '(0, 1)'],
              correctIndex: 1,
              hint: 'Both range(2) and range(3) begin at 0.',
              explanation: 'At the start, row = 0 and col = 0, so it prints 0 0 first.'
            }
          ]
        },
        {
          id: 'm9_l8',
          order: 8,
          title: 'Loop Visualization Lab',
          shortTitle: 'Loop Visualizer',
          type: 'simulator',
          simulatorTarget: 'forloop',
          mascotLine: 'Watch variable i step through range() live in the visualizer!',
          explanation: 'Visualizing each iteration makes it crystal clear how start, end, and step shape the sequence and why the end number is never included.',
          code: 'for i in range(1, 6):\n    print(i)',
          questions: [
            {
              prompt: 'In for i in range(1, 6):, what is the value of i during the 3rd iteration?',
              options: ['2', '3', '4'],
              correctIndex: 1,
              hint: '1st is 1, 2nd is 2, 3rd is...',
              explanation: 'The sequence is 1, 2, 3, 4, 5, so the 3rd iteration has i = 3.'
            },
            {
              prompt: 'What happens if you change step from 1 to 2 in range(1, 6, 2)?',
              options: ['Prints 1, 3, 5', 'Prints 1, 2, 3', 'Prints 2, 4, 6'],
              correctIndex: 0,
              hint: 'Start at 1 and add 2 each step while < 6.',
              explanation: 'Starting at 1 and stepping by 2 produces 1, 3, 5.'
            },
            {
              prompt: 'Why is 6 never printed by for i in range(1, 6):?',
              options: ['Because stop is exclusive', 'Because 6 is even', 'Because print skips the last value'],
              correctIndex: 0,
              hint: 'Python range(start, stop) stops right before stop.',
              explanation: 'In Python, the stop argument of range() is always exclusive.'
            }
          ]
        },
        {
          id: 'm9_l9',
          order: 9,
          title: 'Module 09 Boss Challenge',
          shortTitle: 'Boss Challenge',
          type: 'bonus',
          mascotLine: 'Show off your loop mastery to unlock Module 10!',
          explanation: 'Test your ability to trace accumulators, range steps, and list iterations.',
          code: 'total = 0\nfor n in range(1, 5):\n    total += n\nprint(total)',
          questions: [
            {
              prompt: 'What is printed at the end of this accumulator loop?',
              options: ['10', '15', '4'],
              correctIndex: 0,
              hint: 'Add 1 + 2 + 3 + 4.',
              explanation: 'range(1, 5) gives 1, 2, 3, 4. Their sum is 1 + 2 + 3 + 4 = 10.'
            },
            {
              prompt: 'Which loop prints the even numbers 0, 2, 4?',
              options: ['range(0, 5, 2)', 'range(0, 4, 2)', 'range(2, 6, 2)'],
              correctIndex: 0,
              hint: 'We need 0 included and 4 included, stopping before 5.',
              explanation: 'range(0, 5, 2) yields 0, 2, 4.'
            },
            {
              prompt: 'How many times does for n in range(10, 13): run?',
              options: ['2', '3', '4'],
              correctIndex: 1,
              hint: 'Count the values: 10, 11, 12.',
              explanation: 'range(10, 13) yields 10, 11, and 12 — 3 iterations total.'
            }
          ]
        }
      ]
    },
    {
      id: 'mod10',
      number: '10',
      title: 'Loop Control Statements',
      subtitle: 'Steer loops dynamically with break, continue & pass.',
      simulatorId: 'traffic',
      simulatorLabel: 'Traffic Light Loop Simulator',
      accent: '#F59E0B',
      lessons: [
        {
          id: 'm10_l1',
          order: 1,
          title: 'Introduction to Loop Control',
          shortTitle: 'Intro to Control',
          type: 'lesson',
          mascotLine: 'Sometimes you need to exit early or skip a turn inside a loop!',
          explanation: 'Python gives you three special keywords to alter normal loop flow: break (stop completely), continue (skip to next turn), and pass (placeholder that does nothing).',
          code: 'for x in [1, 2, 3]:\n    if x == 2:\n        continue\n    print(x)',
          questions: [
            {
              prompt: 'Which three keywords control loop execution in Python?',
              options: ['stop, skip, wait', 'break, continue, pass', 'exit, next, none'],
              correctIndex: 1,
              hint: 'Look at the Module 10 topics!',
              explanation: 'break, continue, and pass are Python’s built-in loop control statements.'
            },
            {
              prompt: 'What does the code example print?',
              options: ['1 and 3', '1 and 2', '1, 2, 3'],
              correctIndex: 0,
              hint: 'When x == 2, continue skips print(x).',
              explanation: 'continue skips printing 2, so only 1 and 3 are printed.'
            },
            {
              prompt: 'Which keyword does nothing and acts as an empty placeholder?',
              options: ['break', 'continue', 'pass'],
              correctIndex: 2,
              hint: 'It simply lets execution pass right through.',
              explanation: 'pass is a no-op placeholder statement in Python.'
            }
          ]
        },
        {
          id: 'm10_l2',
          order: 2,
          title: 'The Break Statement',
          shortTitle: 'Break',
          type: 'lesson',
          mascotLine: 'break hits the emergency brake and exits the loop immediately!',
          explanation: 'When Python hits break inside a loop, the loop terminates right away—even if more items remain—and execution continues after the loop.',
          code: 'for num in [1, 2, 3, 4]:\n    if num == 3:\n        break\n    print(num)',
          questions: [
            {
              prompt: 'What will this code print?',
              options: ['1, 2', '1, 2, 3', '1, 2, 4'],
              correctIndex: 0,
              hint: 'When num becomes 3, break runs BEFORE print(num).',
              explanation: 'It prints 1 and 2, then breaks at 3 so neither 3 nor 4 is printed.'
            },
            {
              prompt: 'After break runs, what happens to the remaining iterations?',
              options: ['They run at the end', 'They are skipped forever', 'They trigger an error'],
              correctIndex: 1,
              hint: 'break exits the loop completely.',
              explanation: 'break permanently exits the loop immediately.'
            },
            {
              prompt: 'If break is placed AFTER print(num), what prints when num == 3?',
              options: ['1, 2', '1, 2, 3', '1, 2, 3, 4'],
              correctIndex: 1,
              hint: 'print(num) runs before break stops the loop.',
              explanation: 'Because print(3) executes first, 1, 2, and 3 print before break exits.'
            }
          ]
        },
        {
          id: 'm10_l3',
          order: 3,
          title: 'The Continue Statement',
          shortTitle: 'Continue',
          type: 'lesson',
          mascotLine: 'continue skips just the current turn and jumps to the next item!',
          explanation: 'Unlike break, continue does NOT exit the loop. It skips the remaining lines in the current iteration and starts the next iteration.',
          code: 'for light in ["Red", "Yellow", "Green"]:\n    if light == "Yellow":\n        continue\n    print(light)',
          questions: [
            {
              prompt: 'What is printed by the traffic light code above?',
              options: ['Red only', 'Red and Green', 'Yellow only'],
              correctIndex: 1,
              hint: 'Yellow triggers continue, skipping print(light), then the loop moves to Green.',
              explanation: 'Red prints, Yellow is skipped by continue, and Green prints.'
            },
            {
              prompt: 'Does continue end the entire loop?',
              options: ['Yes', 'No, it only skips the current iteration', 'Only on strings'],
              correctIndex: 1,
              hint: 'Think of skipping one song instead of turning off the player.',
              explanation: 'continue advances directly to the next iteration of the loop.'
            },
            {
              prompt: 'What happens to code written AFTER continue inside the same loop body?',
              options: ['It runs twice', 'It is skipped for that iteration', 'It exits Python'],
              correctIndex: 1,
              hint: 'continue jumps straight back to the loop header.',
              explanation: 'Any statements after continue in the loop body are skipped for the current turn.'
            }
          ]
        },
        {
          id: 'm10_l4',
          order: 4,
          title: 'The Pass Statement',
          shortTitle: 'Pass',
          type: 'lesson',
          mascotLine: 'pass is a polite placeholder—it literally does nothing!',
          explanation: 'Python does not allow empty indented blocks. When you are sketching out a loop or if block for later, use pass so Python stays valid and runs normally.',
          code: 'for item in ["A", "B"]:\n    if item == "A":\n        pass\n    print(item)',
          questions: [
            {
              prompt: 'What does the code above output?',
              options: ['B only', 'A and B', 'Nothing'],
              correctIndex: 1,
              hint: 'pass does not break or skip print(item)!',
              explanation: 'pass does nothing, so execution continues down to print(item) for both A and B.'
            },
            {
              prompt: 'Why do developers use pass?',
              options: ['To terminate loops fast', 'As a valid empty placeholder block', 'To double loop speed'],
              correctIndex: 1,
              hint: 'Empty if/for blocks cause IndentationError without pass.',
              explanation: 'pass prevents syntax errors when a block is intentionally left empty.'
            },
            {
              prompt: 'If you write an empty if block without pass, what happens?',
              options: ['Python gives an IndentationError', 'Python ignores it', 'It prints None'],
              correctIndex: 0,
              hint: 'Python requires at least one statement inside an indented block.',
              explanation: 'An empty block triggers an IndentationError; pass keeps the syntax valid.'
            }
          ]
        },
        {
          id: 'm10_l5',
          order: 5,
          title: 'Break vs Continue',
          shortTitle: 'Break vs Continue',
          type: 'lesson',
          mascotLine: 'Master the key difference: Stop All vs Skip One!',
          explanation: 'Use break when you found what you needed and want to stop searching. Use continue when you want to ignore bad/unwanted items but keep going.',
          code: 'for n in range(1, 6):\n    if n == 2:\n        continue\n    if n == 4:\n        break\n    print(n)',
          questions: [
            {
              prompt: 'Trace carefully! What does this code print?',
              options: ['1, 3', '1, 2, 3', '1, 3, 5'],
              correctIndex: 0,
              hint: '1 prints, 2 is skipped (continue), 3 prints, 4 stops the loop (break).',
              explanation: 'Only 1 and 3 reach print(n) before break ends the loop at 4.'
            },
            {
              prompt: 'Which statement should you use to stop searching a list once a target item is found?',
              options: ['pass', 'continue', 'break'],
              correctIndex: 2,
              hint: 'No need to keep checking the rest of the list!',
              explanation: 'break exits the search loop immediately once the target is found.'
            },
            {
              prompt: 'Which statement skips an unwanted item while keeping the loop alive for remaining items?',
              options: ['break', 'continue', 'pass'],
              correctIndex: 1,
              hint: 'Think "skip one, continue the rest".',
              explanation: 'continue skips only the current iteration and keeps looping.'
            }
          ]
        },
        {
          id: 'm10_l6',
          order: 6,
          title: 'Real-Life Applications',
          shortTitle: 'Real-Life Uses',
          type: 'lesson',
          mascotLine: 'See how break, continue & pass power real apps and games!',
          explanation: 'Games use break when HP hits 0; inbox filters use continue to skip spam; API stubs use pass while features are under construction.',
          code: 'scores = [10, -1, 25]\nfor s in scores:\n    if s < 0:\n        continue\n    print("Valid:", s)',
          questions: [
            {
              prompt: 'Why is continue used for s < 0 in the scores loop?',
              options: ['To ignore invalid negative scores and process the rest', 'To stop scoring at -1', 'To turn -1 into 25'],
              correctIndex: 0,
              hint: '25 still needs to be processed after -1.',
              explanation: 'continue skips the invalid -1 entry while still printing "Valid: 25".'
            },
            {
              prompt: 'What is printed by the code above?',
              options: ['Valid: 10 and Valid: 25', 'Valid: 10 only', 'Valid: -1'],
              correctIndex: 0,
              hint: '-1 is skipped, 10 and 25 pass the check.',
              explanation: '10 and 25 are >= 0, so both print while -1 is skipped.'
            },
            {
              prompt: 'In a game loop, which statement stops the loop immediately when player HP reaches 0?',
              options: ['continue', 'pass', 'break'],
              correctIndex: 2,
              hint: 'Game over means stop the loop completely.',
              explanation: 'break terminates the game loop right away when HP hits 0.'
            }
          ]
        },
        {
          id: 'm10_l7',
          order: 7,
          title: 'Traffic Light Lab',
          shortTitle: 'Traffic Light Lab',
          type: 'simulator',
          simulatorTarget: 'traffic',
          mascotLine: 'Control the Traffic Light loop with break, continue & pass!',
          explanation: 'Watch Red, Yellow, and Green lights cycle in real time as you switch between break, continue, and pass inside the loop.',
          code: 'for light in ["Red", "Yellow", "Green"]:\n    if light == "Yellow":\n        break\n    print(light)',
          questions: [
            {
              prompt: 'With if light == "Yellow": break, which lights get printed?',
              options: ['Red only', 'Red and Green', 'Red, Yellow, Green'],
              correctIndex: 0,
              hint: 'The loop exits as soon as it reaches Yellow.',
              explanation: 'Red is printed, then Yellow triggers break before print(light), stopping before Green.'
            },
            {
              prompt: 'If you replace break with pass, what gets printed?',
              options: ['Red only', 'Red and Green', 'Red, Yellow, Green'],
              correctIndex: 2,
              hint: 'pass does not skip or stop anything.',
              explanation: 'With pass, all three lights—Red, Yellow, and Green—are printed.'
            },
            {
              prompt: 'With if light == "Yellow": continue, what gets printed?',
              options: ['Red only', 'Red and Green', 'Yellow only'],
              correctIndex: 1,
              hint: 'Yellow is skipped, while Red and Green print normally.',
              explanation: 'continue skips Yellow only, so Red and Green are printed.'
            }
          ]
        },
        {
          id: 'm10_l8',
          order: 8,
          title: 'Module 10 Final Boss',
          shortTitle: 'Final Boss',
          type: 'bonus',
          mascotLine: 'Beat the Final Boss to master PythonLab!',
          explanation: 'Combine loops, conditionals, and loop control statements to prove your Python mastery.',
          code: 'for ch in "PYTHON":\n    if ch == "H":\n        break\n    if ch == "Y":\n        continue\n    print(ch)',
          questions: [
            {
              prompt: 'What letters are printed by this final boss snippet?',
              options: ['P, T', 'P, Y, T', 'P, T, O, N'],
              correctIndex: 0,
              hint: 'P prints, Y is skipped (continue), T prints, H stops the loop (break).',
              explanation: 'P prints, Y is skipped, T prints, and H triggers break—resulting in P, T.'
            },
            {
              prompt: 'Which keyword leaves a loop running normally without skipping print()?',
              options: ['break', 'continue', 'pass'],
              correctIndex: 2,
              hint: 'It is a no-op placeholder.',
              explanation: 'pass performs no action and allows the rest of the iteration to continue.'
            },
            {
              prompt: 'In for ch in "PYTHON":, what happens if ch == "H" runs break before ch == "O"?',
              options: ['O and N never execute', 'O and N still print', 'continue restarts at P'],
              correctIndex: 0,
              hint: 'break exits the loop immediately at "H".',
              explanation: 'Once break executes at "H", the remaining letters "O" and "N" are never reached.'
            }
          ]
        }
      ]
    }
  ];

  const CHALLENGES = [
    {
      id: 'ch1',
      difficulty: 'Easy',
      topic: 'Conditionals',
      xp: 15,
      prompt: 'What will this code print?',
      code: 'x = 12\nif x > 10:\n    print("High")\nelse:\n    print("Low")',
      options: ['High', 'Low', '12'],
      correctIndex: 0,
      explanation: '12 > 10 is True, so Python executes print("High").'
    },
    {
      id: 'ch2',
      difficulty: 'Easy',
      topic: 'Loops',
      xp: 15,
      prompt: 'What will this code print?',
      code: 'for i in range(3):\n    print(i)',
      options: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3'],
      correctIndex: 0,
      explanation: 'range(3) starts at 0 and stops before 3, producing 0, 1, 2.'
    },
    {
      id: 'ch3',
      difficulty: 'Easy',
      topic: 'Loop Control',
      xp: 15,
      prompt: 'Which keyword exits a loop immediately?',
      code: 'for n in [1, 2, 3]:\n    if n == 2:\n        ___',
      options: ['continue', 'break', 'pass'],
      correctIndex: 1,
      explanation: 'break terminates the loop immediately when executed.'
    },
    {
      id: 'ch4',
      difficulty: 'Easy',
      topic: 'Conditionals',
      xp: 15,
      prompt: 'What is the output when lives = 0?',
      code: 'lives = 0\nif lives == 0:\n    print("Game Over")\nelse:\n    print("Continue")',
      options: ['Game Over', 'Continue', '0'],
      correctIndex: 0,
      explanation: 'lives == 0 is True, so "Game Over" is printed.'
    },
    {
      id: 'ch5',
      difficulty: 'Medium',
      topic: 'Loops',
      xp: 25,
      prompt: 'What sequence does range(1, 8, 2) produce?',
      code: 'for i in range(1, 8, 2):\n    print(i)',
      options: ['1, 3, 5, 7', '1, 2, 4, 6', '2, 4, 6, 8'],
      correctIndex: 0,
      explanation: 'Starting at 1 and adding 2 each time while < 8 yields 1, 3, 5, 7.'
    },
    {
      id: 'ch6',
      difficulty: 'Medium',
      topic: 'Loop Control',
      xp: 25,
      prompt: 'What will be printed?',
      code: 'for item in ["A", "B", "C"]:\n    if item == "B":\n        continue\n    print(item)',
      options: ['A, C', 'A only', 'A, B, C'],
      correctIndex: 0,
      explanation: 'continue skips printing "B" and continues to "C".'
    },
    {
      id: 'ch7',
      difficulty: 'Medium',
      topic: 'Conditionals',
      xp: 25,
      prompt: 'Trace the elif chain when grade = 78:',
      code: 'grade = 78\nif grade >= 90:\n    print("A")\nelif grade >= 75:\n    print("B")\nelse:\n    print("C")',
      options: ['A', 'B', 'C'],
      correctIndex: 1,
      explanation: '78 >= 90 is False, while 78 >= 75 is True, so it prints "B".'
    },
    {
      id: 'ch8',
      difficulty: 'Medium',
      topic: 'Loops',
      xp: 25,
      prompt: 'What is printed at the end?',
      code: 'count = 0\nfor ch in "PYTHON":\n    if ch in "AEIOU":\n        count += 1\nprint(count)',
      options: ['1', '2', '6'],
      correctIndex: 0,
      explanation: 'Only "O" in "PYTHON" is in "AEIOU", so count becomes 1.'
    },
    {
      id: 'ch9',
      difficulty: 'Hard',
      topic: 'Loop Control',
      xp: 40,
      prompt: 'Predict the exact output:',
      code: 'for i in range(1, 6):\n    if i % 2 == 0:\n        pass\n    if i == 4:\n        break\n    print(i)',
      options: ['1, 2, 3', '1, 3', '1, 2, 3, 4'],
      correctIndex: 0,
      explanation: 'pass does nothing on i=2 so 2 still prints! Then at i=4, break stops the loop.'
    },
    {
      id: 'ch10',
      difficulty: 'Hard',
      topic: 'Loops',
      xp: 40,
      prompt: 'How many stars (*) are printed in total?',
      code: 'for i in range(3):\n    for j in range(i + 1):\n        print("*")',
      options: ['3', '6', '9'],
      correctIndex: 1,
      explanation: 'Inner loop runs 1 time (i=0), 2 times (i=1), and 3 times (i=2): 1 + 2 + 3 = 6.'
    },
    {
      id: 'ch11',
      difficulty: 'Hard',
      topic: 'Conditionals',
      xp: 40,
      prompt: 'What will print?',
      code: 'a, b = 5, 10\nif a > 3 and (b < 8 or a == 5):\n    print("Unlocked")\nelse:\n    print("Locked")',
      options: ['Unlocked', 'Locked', 'Error'],
      correctIndex: 0,
      explanation: 'b < 8 is False, but a == 5 is True, making the OR True. Since a > 3 is True, the whole condition is True.'
    },
    {
      id: 'ch12',
      difficulty: 'Hard',
      topic: 'Loop Control',
      xp: 40,
      prompt: 'What does this loop output?',
      code: 'total = 0\nfor n in range(1, 7):\n    if n == 3:\n        continue\n    if n == 5:\n        break\n    total += n\nprint(total)',
      options: ['7', '10', '12'],
      correctIndex: 0,
      explanation: '1 + 2 = 3, 3 is skipped, + 4 = 7, then 5 breaks the loop. Output is 7.'
    }
  ];

  const ACHIEVEMENTS = [
    {
      id: 'first_code',
      title: 'First Code',
      description: 'Complete your first Python lesson.',
      icon: 'code',
      target: 1,
      metric: 'lessons'
    },
    {
      id: 'lesson_master',
      title: 'Lesson Master',
      description: 'Complete 5 lessons across modules.',
      icon: 'book',
      target: 5,
      metric: 'lessons'
    },
    {
      id: 'streak_3',
      title: '3-Day Streak',
      description: 'Keep your learning streak for 3 days.',
      icon: 'flame',
      target: 3,
      metric: 'streak'
    },
    {
      id: 'streak_7',
      title: 'Streak Master',
      description: 'Learn for 7 consecutive days.',
      icon: 'crown',
      target: 7,
      metric: 'streak'
    },
    {
      id: 'python_explorer',
      title: 'Python Explorer',
      description: 'Reach Level 2 (150+ XP).',
      icon: 'compass',
      target: 150,
      metric: 'xp'
    },
    {
      id: 'perfect_score',
      title: 'Perfect Score',
      description: 'Complete a lesson without any mistakes.',
      icon: 'star',
      target: 1,
      metric: 'perfectLessons'
    },
    {
      id: 'code_explorer',
      title: 'Code Explorer',
      description: 'Solve 5 practice challenges.',
      icon: 'trophy',
      target: 5,
      metric: 'challenges'
    },
    {
      id: 'python_master',
      title: 'Python Master',
      description: 'Complete all 26 lessons across Modules 08, 09, and 10.',
      icon: 'snake',
      target: 26,
      metric: 'lessons'
    }
  ];

  const LEADERBOARD_PEERS = [
    { id: 'p1', name: 'Aarav K.', avatar: 'wizard', xp: 740, streak: 12 },
    { id: 'p2', name: 'Maya Chen', avatar: 'hoodie', xp: 520, streak: 9 },
    { id: 'p3', name: 'Lucas Rivera', avatar: 'cyber', xp: 410, streak: 6 },
    { id: 'p4', name: 'Sofia Patel', avatar: 'star', xp: 280, streak: 5 },
    { id: 'p5', name: 'Noah Kim', avatar: 'hoodie', xp: 195, streak: 4 },
    { id: 'p6', name: 'Elena Brooks', avatar: 'wizard', xp: 110, streak: 2 }
  ];

  const PLAYGROUND_PRESETS = [
    {
      id: 'conditionals',
      label: 'If-Elif-Else',
      code: 'age = 20\nif age >= 18:\n    print("Eligible to code!")\nelse:\n    print("Keep growing!")'
    },
    {
      id: 'for_range',
      label: 'For Loop + Range',
      code: 'for i in range(1, 6):\n    print("Step:", i)'
    },
    {
      id: 'traffic_break',
      label: 'Traffic Light Break',
      code: 'lights = ["Red", "Yellow", "Green"]\nfor light in lights:\n    if light == "Yellow":\n        print("Caution! Stopping loop.")\n        break\n    print("Light:", light)'
    },
    {
      id: 'continue_filter',
      label: 'Continue Filter',
      code: 'for n in range(1, 7):\n    if n % 2 == 0:\n        continue\n    print("Odd number:", n)'
    }
  ];

  function getAllLessonsFlat() {
    const list = [];
    for (const mod of MODULES) {
      for (const lesson of mod.lessons) {
        list.push({ ...lesson, moduleId: mod.id, moduleNumber: mod.number, moduleTitle: mod.title });
      }
    }
    return list;
  }

  function getLessonById(lessonId) {
    for (const mod of MODULES) {
      for (const lesson of mod.lessons) {
        if (lesson.id === lessonId) {
          return { ...lesson, moduleId: mod.id, moduleNumber: mod.number, moduleTitle: mod.title };
        }
      }
    }
    return null;
  }

  function getLessonIndexById(lessonId) {
    const flat = getAllLessonsFlat();
    return flat.findIndex((l) => l.id === lessonId);
  }

  function getLessonByIndex(index) {
    const flat = getAllLessonsFlat();
    if (!flat.length) return null;
    const numeric = Number.isFinite(Number(index)) ? Math.floor(Number(index)) : 0;
    const clamped = Math.max(0, Math.min(flat.length - 1, numeric));
    return flat[clamped];
  }

  function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
  }

  function createDefaultState() {
    const firstLesson = getLessonByIndex(0);
    const state = {
      userName: 'Learner',
      avatar: 'hoodie',
      experienceLevel: 'beginner',
      onboarded: false,
      xp: 0,
      hearts: MAX_HEARTS,
      streak: 0,
      lastActiveDate: null,
      completedLessons: [],
      readTopics: [],
      flashcardProgress: {},
      telemetry: [],
      wrongAnswersHistory: [],
      seenQuestionIds: [],
      adaptiveDifficulty: 'Beginner',
      conceptRevision: {},
      conceptSnapshots: {},
      diagnosticCompleted: false,
      coachHistory: [],
      currentLessonIndex: 0,
      currentLessonId: firstLesson ? firstLesson.id : 'm8_l1',
      currentQuestionIndex: 0,
      perfectLessons: [],
      completedChallenges: [],
      simulatorsTried: [],
      dailyGoalTarget: 3,
      dailyLessonsDone: 0,
      dailyDate: todayIsoDate(),
      unlockedAchievements: [],
      notifications: [
        { id: 'n_welcome', text: 'Welcome to PythonLab! Complete Lesson 1 to start your streak and earn XP.', time: 'Just now', unread: true }
      ],
      settings: {
        sound: true,
        darkMode: false,
        reducedMotion: false
      }
    };
    return state;
  }

  function createFreshState(userName = 'Learner') {
    const firstLesson = getLessonByIndex(0);
    const state = {
      userName: userName.trim() || 'Learner',
      avatar: 'hoodie',
      experienceLevel: 'beginner',
      onboarded: true,
      xp: 0,
      hearts: MAX_HEARTS,
      streak: 0,
      lastActiveDate: null,
      completedLessons: [],
      readTopics: [],
      flashcardProgress: {},
      telemetry: [],
      wrongAnswersHistory: [],
      seenQuestionIds: [],
      adaptiveDifficulty: 'Beginner',
      conceptRevision: {},
      conceptSnapshots: {},
      diagnosticCompleted: false,
      coachHistory: [],
      currentLessonIndex: 0,
      currentLessonId: firstLesson ? firstLesson.id : 'm8_l1',
      currentQuestionIndex: 0,
      perfectLessons: [],
      completedChallenges: [],
      simulatorsTried: [],
      dailyGoalTarget: 3,
      dailyLessonsDone: 0,
      dailyDate: todayIsoDate(),
      unlockedAchievements: [],
      notifications: [
        { id: 'n_welcome', text: 'Welcome to PythonLab! Start Lesson 1 to earn your First Code badge.', time: 'Just now', unread: true }
      ],
      settings: {
        sound: true,
        darkMode: false,
        reducedMotion: false
      }
    };
    return state;
  }

  function applyOnboardingProfile(state, options = {}) {
    const rawName = typeof options.userName === 'string' ? options.userName.trim() : '';
    const validAvatars = new Set(AVATAR_PROFILES.map((a) => a.id));
    const avatar = validAvatars.has(options.avatar) ? options.avatar : (state && state.avatar) || 'hoodie';
    const validExp = new Set(EXPERIENCE_LEVELS.map((e) => e.id));
    const experienceLevel = validExp.has(options.experienceLevel)
      ? options.experienceLevel
      : (state && state.experienceLevel) || 'beginner';
    const goalNum = Number(options.dailyGoalTarget);
    const dailyGoalTarget = [1, 3, 5].includes(goalNum) ? goalNum : (state && state.dailyGoalTarget) || 3;

    const base = options.startFresh
      ? createFreshState(rawName || 'Learner')
      : { ...(state || createDefaultState()) };

    const finalName = rawName || base.userName || 'Learner';
    const defaultDiff =
      experienceLevel === 'refresher' ? 'Intermediate' : experienceLevel === 'basics' ? 'Easy' : 'Beginner';
    const nextState = ensureAdaptiveState({
      ...base,
      userName: finalName,
      avatar,
      experienceLevel,
      dailyGoalTarget,
      adaptiveDifficulty: options.startFresh ? defaultDiff : base.adaptiveDifficulty || defaultDiff,
      onboarded: true,
      readTopics: Array.isArray(base.readTopics) ? [...base.readTopics] : [],
      flashcardProgress:
        base.flashcardProgress && typeof base.flashcardProgress === 'object'
          ? { ...base.flashcardProgress }
          : {},
      settings: {
        ...((state && state.settings) || base.settings || { sound: true, darkMode: false, reducedMotion: false })
      }
    });
    nextState.unlockedAchievements = evaluateAchievements(nextState);
    return nextState;
  }

  function getLibraryTopics() {
    const flat = getAllLessonsFlat();
    return flat.map((lesson) => {
      const notes = LIBRARY_STUDY_NOTES[lesson.id] || {};
      const runRes = runPythonSnippet(lesson.code);
      const sampleOutput = runRes.ok
        ? (runRes.output.length ? runRes.output.join('\n') : '(No output)')
        : '';
      return {
        id: lesson.id,
        moduleId: lesson.moduleId,
        moduleNumber: lesson.moduleNumber,
        moduleTitle: lesson.moduleTitle,
        order: lesson.order,
        title: lesson.title,
        shortTitle: lesson.shortTitle,
        type: lesson.type,
        simulatorTarget: lesson.simulatorTarget || null,
        readTime: notes.readTime || '2 min read',
        cardPrompt: notes.cardPrompt || `Explain the core Python concept behind "${lesson.title}".`,
        summary: notes.summary || lesson.explanation,
        explanation: lesson.explanation,
        keyPoints: Array.isArray(notes.keyPoints) ? [...notes.keyPoints] : [],
        tip: notes.tip || '',
        code: lesson.code,
        sampleOutput
      };
    });
  }

  function filterLibraryTopics({ moduleId = 'all', query = '', readSet = null } = {}) {
    const topics = getLibraryTopics();
    const q = String(query || '').trim().toLowerCase();
    return topics.filter((topic) => {
      if (moduleId === 'read') {
        if (!readSet || !readSet.has(topic.id)) return false;
      } else if (moduleId && moduleId !== 'all' && topic.moduleId !== moduleId) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        topic.title,
        topic.shortTitle,
        topic.summary,
        topic.explanation,
        topic.moduleTitle,
        topic.code,
        ...(topic.keyPoints || [])
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function toggleTopicRead(state, topicId) {
    const current = Array.isArray(state && state.readTopics) ? state.readTopics : [];
    const exists = current.includes(topicId);
    const readTopics = exists ? current.filter((id) => id !== topicId) : [...current, topicId];
    return {
      ...(state || createDefaultState()),
      readTopics
    };
  }

  const FLASHCARD_DAY_MS = 24 * 60 * 60 * 1000;
  const FLASHCARD_RATINGS = ['again', 'hard', 'good', 'easy'];

  function formatIntervalLabel(days) {
    if (!Number.isFinite(days) || days <= 0) return 'Now';
    if (days < 1) {
      const hours = Math.max(1, Math.round(days * 24));
      return `${hours} hr${hours === 1 ? '' : 's'}`;
    }
    const rounded = Math.round(days);
    return rounded === 1 ? '1 day' : `${rounded} days`;
  }

  function computeNextFlashcardSchedule(prevProgress, rating, nowMs = Date.now()) {
    const prev = prevProgress && typeof prevProgress === 'object' ? prevProgress : {};
    const reps = Math.max(0, Math.floor(Number(prev.repetitions) || 0));
    const interval = Math.max(0, Number(prev.intervalDays) || 0);
    const ease = Math.max(1.3, Number(prev.easeFactor) || 2.5);
    const normalizedRating = FLASHCARD_RATINGS.includes(rating) ? rating : 'good';

    let nextReps = reps;
    let nextInterval = 1;
    let nextEase = ease;
    let dueAt = nowMs;

    if (normalizedRating === 'again') {
      nextReps = 0;
      nextInterval = 0;
      nextEase = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
      dueAt = nowMs;
    } else if (normalizedRating === 'hard') {
      nextReps = Math.max(1, reps + 1);
      nextInterval = reps === 0 ? 0.5 : Math.max(1, Math.round(interval * 1.2));
      nextEase = Math.max(1.3, Number((ease - 0.15).toFixed(2)));
      dueAt = nowMs + Math.round(nextInterval * FLASHCARD_DAY_MS);
    } else if (normalizedRating === 'good') {
      nextReps = reps + 1;
      if (reps === 0) nextInterval = 1;
      else if (reps === 1) nextInterval = 6;
      else nextInterval = Math.max(2, Math.round(interval * ease));
      nextEase = Number(ease.toFixed(2));
      dueAt = nowMs + Math.round(nextInterval * FLASHCARD_DAY_MS);
    } else if (normalizedRating === 'easy') {
      nextReps = reps + 1;
      if (reps === 0) nextInterval = 4;
      else if (reps === 1) nextInterval = 10;
      else nextInterval = Math.max(3, Math.round(interval * ease * 1.3));
      nextEase = Math.min(3.2, Number((ease + 0.15).toFixed(2)));
      dueAt = nowMs + Math.round(nextInterval * FLASHCARD_DAY_MS);
    }

    return {
      repetitions: nextReps,
      intervalDays: nextInterval,
      easeFactor: nextEase,
      dueAt,
      lastReviewedAt: nowMs,
      lastRating: normalizedRating,
      previewLabel: formatIntervalLabel(nextInterval)
    };
  }

  function formatDueRemainingLabel(dueAt, nowMs = Date.now()) {
    if (!dueAt || dueAt <= nowMs) return 'Due now';
    const diffMs = dueAt - nowMs;
    const hours = Math.round(diffMs / (60 * 60 * 1000));
    if (hours < 24) {
      return `Due in ${Math.max(1, hours)} hr${hours === 1 ? '' : 's'}`;
    }
    const days = Math.max(1, Math.round(diffMs / FLASHCARD_DAY_MS));
    return `Due in ${days} day${days === 1 ? '' : 's'}`;
  }

  function generateFlashcardsFromTopics(topics, flashcardProgress = {}, nowMs = Date.now()) {
    const list = Array.isArray(topics) ? topics : [];
    const progressMap = flashcardProgress && typeof flashcardProgress === 'object' ? flashcardProgress : {};

    return list.map((topic) => {
      const record = progressMap[topic.id] || null;
      const repetitions = record ? Math.max(0, Number(record.repetitions) || 0) : 0;
      const intervalDays = record ? Math.max(0, Number(record.intervalDays) || 0) : 0;
      const easeFactor = record ? Math.max(1.3, Number(record.easeFactor) || 2.5) : 2.5;
      const lastReviewedAt = record ? Number(record.lastReviewedAt) || 0 : 0;
      const dueAt = record ? Number(record.dueAt) || 0 : 0;
      const isNew = lastReviewedAt === 0;
      const isDue = isNew || dueAt <= nowMs;
      const masteryStatus = isNew ? 'New' : intervalDays >= 6 ? 'Mastered' : 'Learning';

      return {
        id: `fc_${topic.id}`,
        topicId: topic.id,
        moduleId: topic.moduleId,
        moduleNumber: topic.moduleNumber,
        moduleTitle: topic.moduleTitle,
        order: topic.order,
        title: topic.title,
        shortTitle: topic.shortTitle,
        frontPrompt: topic.cardPrompt || `Explain "${topic.title}" in Python.`,
        backSummary: topic.summary,
        backExplanation: topic.explanation,
        keyPoints: Array.isArray(topic.keyPoints) ? [...topic.keyPoints] : [],
        code: topic.code,
        sampleOutput: topic.sampleOutput || '',
        tip: topic.tip || '',
        simulatorTarget: topic.simulatorTarget || null,
        repetitions,
        intervalDays,
        easeFactor,
        dueAt,
        lastReviewedAt,
        lastRating: record ? record.lastRating || null : null,
        isNew,
        isDue,
        masteryStatus,
        dueLabel: isNew ? 'New card' : formatDueRemainingLabel(dueAt, nowMs),
        nextIntervals: {
          again: computeNextFlashcardSchedule(record, 'again', nowMs).previewLabel,
          hard: computeNextFlashcardSchedule(record, 'hard', nowMs).previewLabel,
          good: computeNextFlashcardSchedule(record, 'good', nowMs).previewLabel,
          easy: computeNextFlashcardSchedule(record, 'easy', nowMs).previewLabel
        }
      };
    });
  }

  function getFlashcardSessionQueue(cards, includeUpcoming = false) {
    const list = Array.isArray(cards) ? cards : [];
    const dueCards = list.filter((c) => c.isDue);
    if (!includeUpcoming) {
      return dueCards.sort((a, b) => {
        if (a.isNew !== b.isNew) return a.isNew ? 1 : -1;
        return (a.dueAt || 0) - (b.dueAt || 0);
      });
    }
    const upcomingCards = list.filter((c) => !c.isDue).sort((a, b) => (a.dueAt || 0) - (b.dueAt || 0));
    return [...dueCards, ...upcomingCards];
  }

  function reviewFlashcard(state, topicId, rating, nowMs = Date.now()) {
    const safeState = state || createDefaultState();
    const existingMap =
      safeState.flashcardProgress && typeof safeState.flashcardProgress === 'object'
        ? safeState.flashcardProgress
        : {};
    const prevRecord = existingMap[topicId] || null;
    const schedule = computeNextFlashcardSchedule(prevRecord, rating, nowMs);
    const nextProgress = {
      ...existingMap,
      [topicId]: {
        repetitions: schedule.repetitions,
        intervalDays: schedule.intervalDays,
        easeFactor: schedule.easeFactor,
        dueAt: schedule.dueAt,
        lastReviewedAt: schedule.lastReviewedAt,
        lastRating: schedule.lastRating
      }
    };
    return {
      state: {
        ...safeState,
        flashcardProgress: nextProgress
      },
      schedule
    };
  }

  function resetFlashcardSchedule(state, topicIds = null) {
    const safeState = state || createDefaultState();
    if (!Array.isArray(topicIds) || !topicIds.length) {
      return {
        ...safeState,
        flashcardProgress: {}
      };
    }
    const dropSet = new Set(topicIds);
    const nextMap = {};
    const existingMap = safeState.flashcardProgress || {};
    for (const [key, val] of Object.entries(existingMap)) {
      if (!dropSet.has(key)) nextMap[key] = val;
    }
    return {
      ...safeState,
      flashcardProgress: nextMap
    };
  }

  function calculateLevel(xp) {
    const safeXp = Math.max(0, Number(xp) || 0);
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (safeXp >= LEVELS[i].minXp) {
        const current = LEVELS[i];
        const next = LEVELS[i + 1] || null;
        const progressPercent = next
          ? Math.min(100, Math.round(((safeXp - current.minXp) / (next.minXp - current.minXp)) * 100))
          : 100;
        const xpToNext = next ? Math.max(0, next.minXp - safeXp) : 0;
        return {
          level: current.level,
          title: current.title,
          nextTitle: next ? next.title : 'Max Level',
          xpToNext,
          progressPercent
        };
      }
    }
    return { level: 1, title: 'Python Beginner', nextTitle: 'Python Explorer', xpToNext: 150, progressPercent: 0 };
  }

  function evaluateAchievements(state) {
    const unlocked = new Set(state.unlockedAchievements || []);
    const lessonsCount = (state.completedLessons || []).length;
    const challengesCount = (state.completedChallenges || []).length;
    const perfectCount = (state.perfectLessons || []).length;
    const streak = state.streak || 0;
    const xp = state.xp || 0;

    for (const ach of ACHIEVEMENTS) {
      let value = 0;
      if (ach.metric === 'lessons') value = lessonsCount;
      else if (ach.metric === 'streak') value = streak;
      else if (ach.metric === 'xp') value = xp;
      else if (ach.metric === 'perfectLessons') value = perfectCount;
      else if (ach.metric === 'challenges') value = challengesCount;

      if (value >= ach.target) {
        unlocked.add(ach.id);
      }
    }
    return Array.from(unlocked);
  }

  function awardXp(state, amount) {
    const prevLevel = calculateLevel(state.xp).level;
    const nextXp = Math.max(0, (state.xp || 0) + amount);
    const nextState = {
      ...state,
      xp: nextXp
    };
    const nextLevelInfo = calculateLevel(nextXp);
    const newlyUnlocked = evaluateAchievements(nextState).filter(
      (id) => !(state.unlockedAchievements || []).includes(id)
    );
    nextState.unlockedAchievements = Array.from(new Set([...(state.unlockedAchievements || []), ...newlyUnlocked]));

    return {
      state: nextState,
      leveledUp: nextLevelInfo.level > prevLevel,
      newLevel: nextLevelInfo,
      newlyUnlocked
    };
  }

  function deductHeart(state) {
    const hearts = Math.max(0, (state.hearts ?? MAX_HEARTS) - 1);
    return { ...state, hearts };
  }

  function restoreHearts(state, amount = MAX_HEARTS) {
    const hearts = Math.min(MAX_HEARTS, (state.hearts ?? 0) + amount);
    return { ...state, hearts };
  }

  function isLessonUnlocked(state, lessonId) {
    const flat = getAllLessonsFlat();
    const idx = flat.findIndex((l) => l.id === lessonId);
    if (idx <= 0) return idx === 0;
    const completed = new Set(state.completedLessons || []);
    if (completed.has(lessonId)) return true;
    // Unlocked if the immediate previous lesson is completed
    return completed.has(flat[idx - 1].id);
  }

  function getNextLessonId(state) {
    const flat = getAllLessonsFlat();
    const completed = new Set(state.completedLessons || []);
    for (const lesson of flat) {
      if (!completed.has(lesson.id)) {
        return lesson.id;
      }
    }
    return flat[flat.length - 1].id;
  }

  function getResumeLesson(state) {
    const flat = getAllLessonsFlat();
    if (!flat.length) return null;
    if (state && Number.isFinite(Number(state.currentLessonIndex))) {
      return getLessonByIndex(state.currentLessonIndex);
    }
    if (state && state.currentLessonId) {
      const byId = getLessonById(state.currentLessonId);
      if (byId) return byId;
    }
    const nextId = getNextLessonId(state || createDefaultState());
    return getLessonById(nextId) || flat[0];
  }

  function getModuleProgress(state, moduleId) {
    const mod = MODULES.find((m) => m.id === moduleId);
    if (!mod) return { completed: 0, total: 0, percent: 0 };
    const completedSet = new Set(state.completedLessons || []);
    const completed = mod.lessons.filter((l) => completedSet.has(l.id)).length;
    const total = mod.lessons.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  }

  function completeLesson(state, lessonId, { mistakes = 0 } = {}) {
    const today = todayIsoDate();
    const alreadyCompleted = (state.completedLessons || []).includes(lessonId);
    const completedLessons = alreadyCompleted
      ? [...state.completedLessons]
      : [...(state.completedLessons || []), lessonId];

    const isPerfect = mistakes === 0;
    const perfectLessons =
      isPerfect && !(state.perfectLessons || []).includes(lessonId)
        ? [...(state.perfectLessons || []), lessonId]
        : [...(state.perfectLessons || [])];

    const dailyLessonsDone = state.dailyDate === today ? (state.dailyLessonsDone || 0) + 1 : 1;
    const xpEarned = alreadyCompleted ? 15 : isPerfect ? 50 : 25;

    let updated = {
      ...state,
      completedLessons,
      perfectLessons,
      dailyLessonsDone,
      dailyDate: today
    };
    updated = touchActiveStreak(updated, today);

    const nextId = getNextLessonId(updated);
    const nextIdx = getLessonIndexById(nextId);
    updated.currentLessonId = nextId;
    updated.currentLessonIndex = nextIdx >= 0 ? nextIdx : 0;
    updated.currentQuestionIndex = 0;

    // If replaying a completed lesson while low on hearts, restore 1 heart
    if (alreadyCompleted && updated.hearts < MAX_HEARTS) {
      updated = restoreHearts(updated, 1);
    }

    const xpResult = awardXp(updated, xpEarned);
    return {
      ...xpResult,
      xpEarned,
      isPerfect,
      alreadyCompleted
    };
  }

  function solveChallenge(state, challengeId, xpReward, isCorrect) {
    if (!isCorrect) {
      return {
        state: deductHeart(state),
        xpEarned: 0,
        leveledUp: false,
        newlyUnlocked: []
      };
    }
    const alreadySolved = (state.completedChallenges || []).includes(challengeId);
    const completedChallenges = alreadySolved
      ? [...state.completedChallenges]
      : [...(state.completedChallenges || []), challengeId];
    const xpEarned = alreadySolved ? 5 : xpReward;
    let updated = {
      ...state,
      completedChallenges,
      hearts: Math.min(MAX_HEARTS, (state.hearts || 0) + (state.hearts < MAX_HEARTS ? 1 : 0))
    };
    updated = touchActiveStreak(updated);
    const xpResult = awardXp(updated, xpEarned);
    return {
      ...xpResult,
      xpEarned
    };
  }

  function getOutputPredictionChallenges() {
    const excludedIds = new Set(['ch3', 'ch10']);
    return CHALLENGES.filter((c) => !excludedIds.has(c.id));
  }

  function getDailyChallengePool(dateKey = todayIsoDate(), count = 4) {
    const pool = getOutputPredictionChallenges();
    const targetCount = Math.max(3, Math.min(4, Number(count) || 4));
    if (pool.length <= targetCount) return [...pool];

    const key = String(dateKey || todayIsoDate());
    let seed = 2166136261;
    for (let i = 0; i < key.length; i += 1) {
      seed ^= key.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    const baseOffset = Math.abs(seed);

    const easy = pool.filter((c) => c.difficulty === 'Easy');
    const medium = pool.filter((c) => c.difficulty === 'Medium');
    const hard = pool.filter((c) => c.difficulty === 'Hard');

    const picked = [];
    const pickUnique = (bucket, salt) => {
      if (!bucket.length) return;
      const startIdx = (baseOffset + salt) % bucket.length;
      for (let i = 0; i < bucket.length; i += 1) {
        const candidate = bucket[(startIdx + i) % bucket.length];
        if (!picked.some((item) => item.id === candidate.id)) {
          picked.push(candidate);
          return;
        }
      }
    };

    pickUnique(easy, 0);
    pickUnique(medium, 1);
    pickUnique(hard, 2);
    if (targetCount >= 4) {
      pickUnique(medium, 3);
    }

    for (let i = 0; i < pool.length && picked.length < targetCount; i += 1) {
      const candidate = pool[(baseOffset + i) % pool.length];
      if (!picked.some((item) => item.id === candidate.id)) {
        picked.push(candidate);
      }
    }

    return picked.slice(0, targetCount);
  }

  function normalizePrintedOutput(rawValue) {
    let text = String(rawValue == null ? '' : rawValue).trim();
    if (
      text.length >= 2 &&
      ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'")))
    ) {
      text = text.slice(1, -1).trim();
    }
    if (!text) return '';

    const tokens = text
      .replace(/\r\n/g, '\n')
      .split(/[\s,]+/)
      .map((part) => {
        let cleaned = part.trim();
        if (
          cleaned.length >= 2 &&
          ((cleaned.startsWith('"') && cleaned.endsWith('"')) ||
            (cleaned.startsWith("'") && cleaned.endsWith("'")))
        ) {
          cleaned = cleaned.slice(1, -1).trim();
        }
        return cleaned.toLowerCase();
      })
      .filter(Boolean);

    return tokens.join(' ');
  }

  function evaluateChallengeTextAnswer(challenge, rawInput) {
    const expectedDisplay =
      challenge && Array.isArray(challenge.options) && Number.isInteger(challenge.correctIndex)
        ? String(challenge.options[challenge.correctIndex] || '')
        : '';
    const trimmed = String(rawInput == null ? '' : rawInput).trim();
    if (!trimmed) {
      return {
        isCorrect: false,
        isEmpty: true,
        normalizedUser: '',
        expectedDisplay
      };
    }

    const normalizedUser = normalizePrintedOutput(trimmed);
    const normalizedExpected = normalizePrintedOutput(expectedDisplay);
    return {
      isCorrect: Boolean(normalizedExpected && normalizedUser === normalizedExpected),
      isEmpty: false,
      normalizedUser,
      expectedDisplay
    };
  }

  function touchActiveStreak(state, currentDateStr = todayIsoDate()) {
    const curStreak = Number(state.streak) || 0;
    if (!state.lastActiveDate || curStreak <= 0) {
      return {
        ...state,
        streak: 1,
        lastActiveDate: currentDateStr
      };
    }
    if (state.lastActiveDate === currentDateStr) {
      return state;
    }
    const prev = new Date(state.lastActiveDate + 'T00:00:00Z');
    const curr = new Date(currentDateStr + 'T00:00:00Z');
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    const nextStreak = diffDays === 1 ? curStreak + 1 : 1;
    return {
      ...state,
      streak: nextStreak,
      lastActiveDate: currentDateStr
    };
  }

  function updateStreakOnVisit(state, currentDateStr = todayIsoDate()) {
    const curStreak = Number(state.streak) || 0;
    if (!state.lastActiveDate || curStreak <= 0) {
      return state.streak === 0 ? state : { ...state, streak: 0 };
    }
    if (state.lastActiveDate === currentDateStr) {
      return state;
    }
    const prev = new Date(state.lastActiveDate + 'T00:00:00Z');
    const curr = new Date(currentDateStr + 'T00:00:00Z');
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    let nextStreak = curStreak;
    let nextXp = state.xp || 0;
    const notifications = [...(state.notifications || [])];

    if (diffDays === 1) {
      nextStreak += 1;
      nextXp += 20;
      notifications.unshift({
        id: 'streak_' + currentDateStr,
        text: `${nextStreak}-day streak! +20 daily streak XP awarded.`,
        time: 'Today',
        unread: true
      });
    } else if (diffDays > 1) {
      nextStreak = 0;
    }

    const dailyLessonsDone = state.dailyDate === currentDateStr ? state.dailyLessonsDone : 0;
    const updated = {
      ...state,
      streak: nextStreak,
      xp: nextXp,
      lastActiveDate: currentDateStr,
      dailyLessonsDone,
      dailyDate: currentDateStr,
      notifications: notifications.slice(0, 8)
    };
    updated.unlockedAchievements = evaluateAchievements(updated);
    return updated;
  }

  function isSoundEnabled(storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return true;
    try {
      const raw = store.getItem(SOUND_STORAGE_KEY);
      if (raw === 'false') return false;
      if (raw === 'true') return true;
      const stateRaw = store.getItem(STORAGE_KEY);
      if (stateRaw) {
        const parsed = JSON.parse(stateRaw);
        if (parsed && parsed.settings && typeof parsed.settings.sound === 'boolean') {
          return parsed.settings.sound;
        }
      }
    } catch {
      // Ignore storage access errors cleanly
    }
    return true;
  }

  function setSoundEnabled(enabled, storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const next = Boolean(enabled);
    if (store) {
      try {
        store.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage quota errors cleanly
      }
    }
    return next;
  }

  function getSoundIconPath(enabled) {
    return enabled ? SOUND_WAVES_PATH : SOUND_MUTE_PATH;
  }

  function getSoundIconSvg(enabled) {
    const isOn = Boolean(enabled);
    const statePath = getSoundIconPath(isOn);
    const stateAttr = isOn ? 'on' : 'off';
    return (
      `<svg class="sound-icon-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-sound-state="${stateAttr}">` +
      `<path class="sound-speaker-path" d="${SOUND_SPEAKER_PATH}"/>` +
      `<path class="sound-state-path" d="${statePath}"/>` +
      `</svg>`
    );
  }

  function injectAndUpdateSoundSvg(container, enabled) {
    if (!container) return;
    const isOn = Boolean(enabled);
    const targetPath = getSoundIconPath(isOn);
    const stateAttr = isOn ? 'on' : 'off';
    const svgEl = typeof container.querySelector === 'function' ? container.querySelector('svg.sound-icon-svg') : null;
    const statePathEl = svgEl && typeof svgEl.querySelector === 'function' ? svgEl.querySelector('path.sound-state-path') : null;

    if (!svgEl || !statePathEl) {
      container.innerHTML = getSoundIconSvg(isOn);
      return;
    }

    svgEl.setAttribute('data-sound-state', stateAttr);
    statePathEl.setAttribute('d', targetPath);
  }

  function updateSoundToggleUI(rootDoc, storage) {
    const doc = rootDoc || (typeof document !== 'undefined' ? document : null);
    const isUnmuted = isSoundEnabled(storage);
    if (!doc) return isUnmuted;

    const headerBtn = doc.getElementById('sound-toggle-header');
    const soundIcon = doc.getElementById('sound-icon-span');
    injectAndUpdateSoundSvg(soundIcon, isUnmuted);
    if (headerBtn) {
      headerBtn.setAttribute('aria-pressed', isUnmuted ? 'true' : 'false');
      headerBtn.setAttribute('aria-label', isUnmuted ? 'Mute sound effects' : 'Unmute sound effects');
      headerBtn.setAttribute('title', isUnmuted ? 'Sound On — Click to mute' : 'Sound Muted — Click to unmute');
      headerBtn.classList.toggle('is-sound-on', isUnmuted);
      headerBtn.classList.toggle('is-sound-muted', !isUnmuted);
    }

    const settingIcon = doc.getElementById('setting-sound-icon');
    const settingStatus = doc.getElementById('setting-sound-status');
    const settingToggle = doc.getElementById('setting-sound-toggle');
    injectAndUpdateSoundSvg(settingIcon, isUnmuted);
    if (settingIcon) {
      settingIcon.classList.toggle('is-sound-on', isUnmuted);
      settingIcon.classList.toggle('is-sound-muted', !isUnmuted);
    }
    if (settingStatus) {
      settingStatus.textContent = isUnmuted ? 'Unmuted' : 'Muted';
      settingStatus.classList.toggle('is-sound-on', isUnmuted);
      settingStatus.classList.toggle('is-sound-muted', !isUnmuted);
    }
    if (settingToggle) {
      settingToggle.setAttribute('aria-checked', isUnmuted ? 'true' : 'false');
      settingToggle.setAttribute('aria-label', isUnmuted ? 'Sound Effects: Unmuted' : 'Sound Effects: Muted');
      settingToggle.classList.toggle('is-sound-on', isUnmuted);
      settingToggle.classList.toggle('is-sound-muted', !isUnmuted);
    }

    return isUnmuted;
  }

  function resolveClampedLessonIndex(rawIndex, fallbackState) {
    const flat = getAllLessonsFlat();
    const maxIdx = Math.max(0, flat.length - 1);
    if (Number.isFinite(Number(rawIndex))) {
      return Math.max(0, Math.min(maxIdx, Math.floor(Number(rawIndex))));
    }
    if (fallbackState && fallbackState.currentLessonId) {
      const idxById = getLessonIndexById(fallbackState.currentLessonId);
      if (idxById >= 0) return idxById;
    }
    const nextId = getNextLessonId(fallbackState || createDefaultState());
    const idx = getLessonIndexById(nextId);
    return idx >= 0 ? idx : 0;
  }

  function saveProgress(progressOrIndex, xpTotal, storage) {
    let store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    let xpOverride = xpTotal;
    if (
      xpTotal &&
      typeof xpTotal === 'object' &&
      typeof xpTotal.getItem === 'function' &&
      typeof xpTotal.setItem === 'function'
    ) {
      store = xpTotal;
      xpOverride = undefined;
    }

    let existingState = null;
    if (store) {
      try {
        const rawState = store.getItem(STORAGE_KEY);
        if (rawState) existingState = JSON.parse(rawState);
      } catch {
        existingState = null;
      }
    }

    const baseState = existingState ? { ...createDefaultState(), ...existingState } : createDefaultState();
    let targetIndex = baseState.currentLessonIndex;
    let targetLessonId = baseState.currentLessonId;
    let targetQuestionIdx = baseState.currentQuestionIndex || 0;
    let targetXp = baseState.xp;
    let stateToPersist = baseState;

    if (typeof progressOrIndex === 'number' && Number.isFinite(progressOrIndex)) {
      targetIndex = resolveClampedLessonIndex(progressOrIndex, baseState);
      const lessonObj = getLessonByIndex(targetIndex);
      targetLessonId = lessonObj ? lessonObj.id : baseState.currentLessonId;
      if (typeof xpOverride === 'number' && Number.isFinite(xpOverride)) {
        targetXp = Math.max(0, Math.round(xpOverride));
      }
    } else if (progressOrIndex && typeof progressOrIndex === 'object') {
      const hasFullStateShape = Array.isArray(progressOrIndex.completedLessons);
      if (hasFullStateShape) {
        stateToPersist = { ...baseState, ...progressOrIndex };
      }
      if (Number.isFinite(Number(progressOrIndex.currentLessonIndex))) {
        targetIndex = resolveClampedLessonIndex(progressOrIndex.currentLessonIndex, stateToPersist);
      } else if (Number.isFinite(Number(progressOrIndex.lessonIndex))) {
        targetIndex = resolveClampedLessonIndex(progressOrIndex.lessonIndex, stateToPersist);
      } else if (progressOrIndex.currentLessonId || progressOrIndex.lessonId) {
        const idx = getLessonIndexById(progressOrIndex.currentLessonId || progressOrIndex.lessonId);
        targetIndex = idx >= 0 ? idx : resolveClampedLessonIndex(undefined, stateToPersist);
      } else {
        targetIndex = resolveClampedLessonIndex(stateToPersist.currentLessonIndex, stateToPersist);
      }
      const lessonObj = getLessonByIndex(targetIndex);
      targetLessonId =
        progressOrIndex.currentLessonId ||
        progressOrIndex.lessonId ||
        (lessonObj ? lessonObj.id : stateToPersist.currentLessonId);
      if (Number.isFinite(Number(progressOrIndex.currentQuestionIndex))) {
        targetQuestionIdx = Math.max(0, Math.floor(Number(progressOrIndex.currentQuestionIndex)));
      } else if (Number.isFinite(Number(progressOrIndex.questionIndex))) {
        targetQuestionIdx = Math.max(0, Math.floor(Number(progressOrIndex.questionIndex)));
      }
      if (Number.isFinite(Number(progressOrIndex.xp))) {
        targetXp = Math.max(0, Math.round(Number(progressOrIndex.xp)));
      } else if (typeof xpOverride === 'number' && Number.isFinite(xpOverride)) {
        targetXp = Math.max(0, Math.round(xpOverride));
      } else {
        targetXp = Math.max(0, Math.round(Number(stateToPersist.xp) || 0));
      }
    } else {
      targetIndex = resolveClampedLessonIndex(baseState.currentLessonIndex, baseState);
      const lessonObj = getLessonByIndex(targetIndex);
      targetLessonId = lessonObj ? lessonObj.id : baseState.currentLessonId;
      targetXp = typeof xpOverride === 'number' && Number.isFinite(xpOverride)
        ? Math.max(0, Math.round(xpOverride))
        : Math.max(0, Math.round(Number(baseState.xp) || 0));
    }

    const syncedLesson = getLessonByIndex(targetIndex);
    const maxQuestionIdx = syncedLesson && Array.isArray(syncedLesson.questions)
      ? Math.max(0, syncedLesson.questions.length - 1)
      : 0;
    targetQuestionIdx = Math.max(0, Math.min(maxQuestionIdx, targetQuestionIdx));

    const progressPayload = {
      currentLessonIndex: targetIndex,
      currentLessonId: targetLessonId,
      questionIndex: targetQuestionIdx,
      xp: targetXp,
      updatedAt: new Date().toISOString()
    };

    const nextState = {
      ...stateToPersist,
      xp: targetXp,
      currentLessonIndex: targetIndex,
      currentLessonId: targetLessonId,
      currentQuestionIndex: targetQuestionIdx
    };
    nextState.unlockedAchievements = evaluateAchievements(nextState);

    if (store) {
      try {
        store.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progressPayload));
        store.setItem(STORAGE_KEY, JSON.stringify(nextState));
        const soundOn =
          nextState.settings && typeof nextState.settings.sound === 'boolean'
            ? nextState.settings.sound
            : true;
        store.setItem(SOUND_STORAGE_KEY, String(soundOn));
      } catch {
        // Ignore storage quota errors cleanly
      }
    }

    return progressPayload;
  }

  function loadProgress(storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const fallback = createDefaultState();
    if (!store) {
      return {
        currentLessonIndex: fallback.currentLessonIndex,
        currentLessonId: fallback.currentLessonId,
        questionIndex: 0,
        xp: fallback.xp
      };
    }
    try {
      const rawProgress = store.getItem(PROGRESS_STORAGE_KEY);
      if (rawProgress) {
        const parsed = JSON.parse(rawProgress);
        if (parsed && typeof parsed === 'object') {
          const idx = resolveClampedLessonIndex(parsed.currentLessonIndex, parsed);
          const lesson = getLessonByIndex(idx);
          const maxQ = lesson && Array.isArray(lesson.questions) ? Math.max(0, lesson.questions.length - 1) : 0;
          const qIdx = Number.isFinite(Number(parsed.questionIndex))
            ? Math.max(0, Math.min(maxQ, Math.floor(Number(parsed.questionIndex))))
            : 0;
          return {
            currentLessonIndex: idx,
            currentLessonId: (lesson && lesson.id) || parsed.currentLessonId || fallback.currentLessonId,
            questionIndex: qIdx,
            xp: Number.isFinite(Number(parsed.xp)) ? Math.max(0, Math.round(Number(parsed.xp))) : fallback.xp
          };
        }
      }
      const rawState = store.getItem(STORAGE_KEY);
      if (rawState) {
        const parsedState = JSON.parse(rawState);
        if (parsedState && typeof parsedState === 'object') {
          const idx = resolveClampedLessonIndex(parsedState.currentLessonIndex, parsedState);
          const lesson = getLessonByIndex(idx);
          return {
            currentLessonIndex: idx,
            currentLessonId: (lesson && lesson.id) || parsedState.currentLessonId || fallback.currentLessonId,
            questionIndex: Number.isFinite(Number(parsedState.currentQuestionIndex))
              ? Math.max(0, Math.floor(Number(parsedState.currentQuestionIndex)))
              : 0,
            xp: Number.isFinite(Number(parsedState.xp)) ? Math.max(0, Math.round(Number(parsedState.xp))) : fallback.xp
          };
        }
      }
    } catch {
      // Ignore parse/storage errors cleanly
    }
    return {
      currentLessonIndex: fallback.currentLessonIndex,
      currentLessonId: fallback.currentLessonId,
      questionIndex: 0,
      xp: fallback.xp
    };
  }

  function loadState(storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return createDefaultState();
    try {
      const raw = store.getItem(STORAGE_KEY);
      const rawSound = store.getItem(SOUND_STORAGE_KEY);
      const rawProgress = store.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) {
        const freshDefault = createDefaultState();
        if (rawSound === 'true' || rawSound === 'false') {
          freshDefault.settings.sound = rawSound === 'true';
        } else {
          store.setItem(SOUND_STORAGE_KEY, String(Boolean(freshDefault.settings.sound)));
        }
        if (rawProgress) {
          const prog = loadProgress(store);
          freshDefault.currentLessonIndex = prog.currentLessonIndex;
          freshDefault.currentLessonId = prog.currentLessonId;
          freshDefault.currentQuestionIndex = prog.questionIndex;
          freshDefault.xp = prog.xp;
          freshDefault.unlockedAchievements = evaluateAchievements(freshDefault);
        }
        return freshDefault;
      }
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      const merged = {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
      if (rawProgress) {
        const prog = loadProgress(store);
        merged.currentLessonIndex = prog.currentLessonIndex;
        merged.currentLessonId = prog.currentLessonId;
        merged.currentQuestionIndex = prog.questionIndex;
        merged.xp = prog.xp;
      } else {
        const resolvedIdx = resolveClampedLessonIndex(parsed.currentLessonIndex, merged);
        const lesson = getLessonByIndex(resolvedIdx);
        merged.currentLessonIndex = resolvedIdx;
        merged.currentLessonId = lesson ? lesson.id : merged.currentLessonId;
        merged.currentQuestionIndex = Number.isFinite(Number(parsed.currentQuestionIndex))
          ? Math.max(0, Math.floor(Number(parsed.currentQuestionIndex)))
          : 0;
      }
      if (rawSound === 'true' || rawSound === 'false') {
        merged.settings.sound = rawSound === 'true';
      } else {
        store.setItem(SOUND_STORAGE_KEY, String(Boolean(merged.settings.sound)));
      }
      merged.unlockedAchievements = evaluateAchievements(merged);
      return updateStreakOnVisit(merged);
    } catch {
      return createDefaultState();
    }
  }

  function saveState(state, storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return;
    try {
      const resolvedIdx = resolveClampedLessonIndex(state && state.currentLessonIndex, state);
      const lesson = getLessonByIndex(resolvedIdx);
      const normalizedState = {
        ...state,
        currentLessonIndex: resolvedIdx,
        currentLessonId: (state && state.currentLessonId) || (lesson ? lesson.id : 'm8_l1'),
        currentQuestionIndex: Number.isFinite(Number(state && state.currentQuestionIndex))
          ? Math.max(0, Math.floor(Number(state.currentQuestionIndex)))
          : 0
      };
      store.setItem(STORAGE_KEY, JSON.stringify(normalizedState));
      store.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          currentLessonIndex: normalizedState.currentLessonIndex,
          currentLessonId: normalizedState.currentLessonId,
          questionIndex: normalizedState.currentQuestionIndex,
          xp: Math.max(0, Math.round(Number(normalizedState.xp) || 0)),
          updatedAt: new Date().toISOString()
        })
      );
      const soundOn =
        normalizedState.settings && typeof normalizedState.settings.sound === 'boolean'
          ? normalizedState.settings.sound
          : true;
      store.setItem(SOUND_STORAGE_KEY, String(soundOn));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  // =========================================================================
  // SIMULATOR 1: DECISION FLOWCHART EVALUATOR
  // =========================================================================
  function evaluateDecisionFlowchart(ageInput, threshold = 18) {
    const age = Number.isFinite(Number(ageInput)) ? Math.round(Number(ageInput)) : 20;
    const limit = Number.isFinite(Number(threshold)) ? Math.round(Number(threshold)) : 18;
    const isEligible = age >= limit;

    const steps = [
      {
        id: 'start',
        activeNode: 'start',
        activeBranch: null,
        codeLine: 1,
        conditionResult: null,
        output: '',
        explanation: `Initialized age = ${age}. Starting execution from the top of the program.`
      },
      {
        id: 'condition',
        activeNode: 'decision',
        activeBranch: null,
        codeLine: 2,
        conditionResult: isEligible,
        output: '',
        explanation: `Evaluating condition: ${age} >= ${limit} is ${isEligible ? 'True' : 'False'}.`
      },
      {
        id: 'branch',
        activeNode: isEligible ? 'yes_node' : 'no_node',
        activeBranch: isEligible ? 'yes' : 'no',
        codeLine: isEligible ? 3 : 5,
        conditionResult: isEligible,
        output: isEligible ? 'Eligible' : 'Not Eligible',
        explanation: isEligible
          ? `Condition is True -> Following YES branch to execute print("Eligible").`
          : `Condition is False -> Skipping if block, following NO branch to execute print("Not Eligible").`
      }
    ];

    return {
      age,
      threshold: limit,
      isEligible,
      output: isEligible ? 'Eligible' : 'Not Eligible',
      steps
    };
  }

  // =========================================================================
  // SIMULATOR 2: FOR-LOOP VISUALIZER GENERATOR
  // =========================================================================
  function generateForLoopSteps(startInput, endInput, stepInput) {
    let start = parseInt(startInput, 10);
    let end = parseInt(endInput, 10);
    let step = parseInt(stepInput, 10);

    if (!Number.isFinite(start)) start = 1;
    if (!Number.isFinite(end)) end = 6;
    if (!Number.isFinite(step) || step === 0) step = 1;

    // Clamp to safe visual bounds (max 20 items) so UI stays crisp
    const values = [];
    if (step > 0) {
      for (let v = start; v < end && values.length < 20; v += step) {
        values.push(v);
      }
    } else {
      for (let v = start; v > end && values.length < 20; v += step) {
        values.push(v);
      }
    }

    const steps = [];
    const outputSoFar = [];

    steps.push({
      stepIndex: 0,
      phase: 'init',
      iteration: 0,
      currentValue: null,
      activeIndex: -1,
      codeLine: 1,
      output: [],
      explanation: values.length
        ? `Ready to run range(${start}, ${end}${step !== 1 ? ', ' + step : ''}) with ${values.length} iteration${values.length === 1 ? '' : 's'}.`
        : `range(${start}, ${end}, ${step}) produces 0 iterations because start does not reach end in that step direction.`
    });

    values.forEach((val, idx) => {
      outputSoFar.push(String(val));
      steps.push({
        stepIndex: idx + 1,
        phase: 'iter',
        iteration: idx + 1,
        currentValue: val,
        activeIndex: idx,
        codeLine: 2,
        output: [...outputSoFar],
        explanation: `Iteration ${idx + 1}: variable i = ${val}. Executes print(i) -> outputs "${val}".`
      });
    });

    steps.push({
      stepIndex: values.length + 1,
      phase: 'done',
      iteration: values.length,
      currentValue: null,
      activeIndex: values.length,
      codeLine: 0,
      output: [...outputSoFar],
      explanation: `Loop finished! All ${values.length} iteration${values.length === 1 ? '' : 's'} completed.`
    });

    return {
      start,
      end,
      step,
      values,
      steps
    };
  }

  // =========================================================================
  // SIMULATOR 3: TRAFFIC LIGHT LOOP STEPPER
  // =========================================================================
  function generateTrafficLightSteps(controlStmt = 'break', targetLight = 'Yellow') {
    const lights = ['Red', 'Yellow', 'Green'];
    const validCtrl = ['none', 'break', 'continue', 'pass'].includes(controlStmt) ? controlStmt : 'none';
    const validTarget = lights.includes(targetLight) ? targetLight : 'Yellow';

    const steps = [];
    const outputSoFar = [];
    let halted = false;

    steps.push({
      phase: 'init',
      iteration: 0,
      currentLight: null,
      action: 'init',
      codeLine: 1,
      output: [],
      halted: false,
      explanation: 'Starting loop over ["Red", "Yellow", "Green"].'
    });

    for (let i = 0; i < lights.length; i++) {
      if (halted) break;
      const light = lights[i];
      const iterNum = i + 1;

      if (validCtrl !== 'none' && light === validTarget) {
        if (validCtrl === 'break') {
          steps.push({
            phase: 'control',
            iteration: iterNum,
            currentLight: light,
            action: 'break',
            codeLine: 3,
            output: [...outputSoFar],
            halted: true,
            explanation: `Iteration ${iterNum}: light == "${light}" is True -> break stops the loop immediately! "${light}" and remaining lights are not printed.`
          });
          halted = true;
          break;
        } else if (validCtrl === 'continue') {
          steps.push({
            phase: 'control',
            iteration: iterNum,
            currentLight: light,
            action: 'continue',
            codeLine: 3,
            output: [...outputSoFar],
            halted: false,
            explanation: `Iteration ${iterNum}: light == "${light}" is True -> continue skips print(light) and jumps to the next light!`
          });
          continue;
        } else if (validCtrl === 'pass') {
          steps.push({
            phase: 'control',
            iteration: iterNum,
            currentLight: light,
            action: 'pass',
            codeLine: 3,
            output: [...outputSoFar],
            halted: false,
            explanation: `Iteration ${iterNum}: light == "${light}" is True -> pass does nothing, so execution falls through to print(light).`
          });
        }
      }

      outputSoFar.push(light);
      steps.push({
        phase: 'print',
        iteration: iterNum,
        currentLight: light,
        action: 'print',
        codeLine: validCtrl === 'none' ? 2 : 4,
        output: [...outputSoFar],
        halted: false,
        explanation: `Iteration ${iterNum}: current light is "${light}" -> print(light) outputs "${light}".`
      });
    }

    steps.push({
      phase: 'done',
      iteration: steps[steps.length - 1].iteration,
      currentLight: halted ? validTarget : null,
      action: halted ? 'stopped' : 'done',
      codeLine: 0,
      output: [...outputSoFar],
      halted,
      explanation: halted
        ? `Loop terminated early via break! Final output: [${outputSoFar.join(', ') || 'empty'}].`
        : `Loop completed all lights! Final output: [${outputSoFar.join(', ')}].`
    });

    return {
      lights,
      controlStmt: validCtrl,
      targetLight: validTarget,
      steps
    };
  }

  // =========================================================================
  // SIMULATOR 4: ELIF CHAIN GRADE ROUTER
  // =========================================================================
  function evaluateElifChain(scoreInput) {
    const raw = Number(scoreInput);
    const score = Number.isFinite(raw) ? Math.max(0, Math.min(100, Math.round(raw))) : 82;

    const matchedBranch =
      score >= 90 ? 'if_a' : score >= 75 ? 'elif_b' : score >= 50 ? 'elif_c' : 'else_p';
    const grade =
      matchedBranch === 'if_a'
        ? 'Grade A 🌟'
        : matchedBranch === 'elif_b'
          ? 'Grade B 👍'
          : matchedBranch === 'elif_c'
            ? 'Grade C 💪'
            : 'Keep Practicing 🐍';

    const steps = [
      {
        id: 'init',
        activeRung: null,
        matchedRung: null,
        codeLine: 1,
        output: '',
        explanation: `Set score = ${score}. Ready to test the if-elif-else ladder from top to bottom.`
      },
      {
        id: 'check_a',
        activeRung: 'if_a',
        matchedRung: matchedBranch === 'if_a' ? 'if_a' : null,
        codeLine: 2,
        output: matchedBranch === 'if_a' ? grade : '',
        explanation:
          score >= 90
            ? `${score} >= 90 is True! Executes print("${grade}") and skips remaining elif/else branches.`
            : `${score} >= 90 is False. Moving down to the first elif check.`
      }
    ];

    if (matchedBranch !== 'if_a') {
      steps.push({
        id: 'check_b',
        activeRung: 'elif_b',
        matchedRung: matchedBranch === 'elif_b' ? 'elif_b' : null,
        codeLine: 4,
        output: matchedBranch === 'elif_b' ? grade : '',
        explanation:
          score >= 75
            ? `${score} >= 75 is True! Executes print("${grade}") and exits the chain.`
            : `${score} >= 75 is False. Moving down to the next elif check.`
      });
    }

    if (matchedBranch === 'elif_c' || matchedBranch === 'else_p') {
      steps.push({
        id: 'check_c',
        activeRung: 'elif_c',
        matchedRung: matchedBranch === 'elif_c' ? 'elif_c' : null,
        codeLine: 6,
        output: matchedBranch === 'elif_c' ? grade : '',
        explanation:
          score >= 50
            ? `${score} >= 50 is True! Executes print("${grade}") and skips else.`
            : `${score} >= 50 is False. Falling through to the else fallback branch.`
      });
    }

    if (matchedBranch === 'else_p') {
      steps.push({
        id: 'check_else',
        activeRung: 'else_p',
        matchedRung: 'else_p',
        codeLine: 8,
        output: grade,
        explanation: `All conditions above were False -> else catches score = ${score} and prints "${grade}".`
      });
    }

    return {
      score,
      matchedBranch,
      grade,
      output: grade,
      steps
    };
  }

  // =========================================================================
  // SIMULATOR 5: NESTED LOOP MATRIX GENERATOR
  // =========================================================================
  function generateNestedLoopSteps(rowsInput, colsInput) {
    const rRaw = parseInt(rowsInput, 10);
    const cRaw = parseInt(colsInput, 10);
    const rows = Number.isFinite(rRaw) ? Math.max(1, Math.min(4, rRaw)) : 3;
    const cols = Number.isFinite(cRaw) ? Math.max(1, Math.min(5, cRaw)) : 4;
    const totalCells = rows * cols;

    const steps = [];
    const visited = [];
    const outputSoFar = [];

    steps.push({
      stepIndex: 0,
      phase: 'init',
      iteration: 0,
      row: null,
      col: null,
      visitedCells: [],
      codeLine: 1,
      output: [],
      explanation: `Ready to run ${rows} outer row${rows === 1 ? '' : 's'} × ${cols} inner col${cols === 1 ? '' : 's'} (${totalCells} total iterations).`
    });

    let iter = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        iter++;
        const coord = `${r},${c}`;
        visited.push(coord);
        outputSoFar.push(`(${r}, ${c})`);
        steps.push({
          stepIndex: iter,
          phase: 'iter',
          iteration: iter,
          row: r,
          col: c,
          visitedCells: [...visited],
          codeLine: 3,
          output: [...outputSoFar],
          explanation: `Outer row = ${r}, Inner col = ${c} -> prints (${r}, ${c}). Step ${iter} of ${totalCells}.`
        });
      }
    }

    steps.push({
      stepIndex: iter + 1,
      phase: 'done',
      iteration: totalCells,
      row: null,
      col: null,
      visitedCells: [...visited],
      codeLine: 0,
      output: [...outputSoFar],
      explanation: `Nested loop complete! Filled all ${rows} × ${cols} = ${totalCells} coordinates.`
    });

    return {
      rows,
      cols,
      totalCells,
      steps
    };
  }

  // =========================================================================
  // PYTHON PLAYGROUND MINI-INTERPRETER (Vanilla ES6+ safe subset)
  // =========================================================================
  function runPythonSnippet(source) {
    const rawLines = String(source || '').replace(/\r\n/g, '\n').split('\n');
    const parsed = [];
    for (let i = 0; i < rawLines.length; i++) {
      const raw = rawLines[i];
      const stripped = stripInlineComment(raw);
      if (!stripped.trim()) continue;
      const indent = raw.match(/^\s*/)[0].length;
      parsed.push({ lineNo: i + 1, indent, text: stripped.trim() });
    }

    const env = Object.create(null);
    const outputs = [];
    let ops = 0;
    const MAX_OPS = 500;

    function tick() {
      ops++;
      if (ops > MAX_OPS) {
        throw new Error('Execution limit reached (possible infinite loop).');
      }
    }

    function stripInlineComment(line) {
      let inSingle = false;
      let inDouble = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === "'" && !inDouble) inSingle = !inSingle;
        else if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (ch === '#' && !inSingle && !inDouble) return line.slice(0, i);
      }
      return line;
    }

    function splitArgs(str) {
      const parts = [];
      let cur = '';
      let depth = 0;
      let inS = false;
      let inD = false;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === "'" && !inD) inS = !inS;
        else if (ch === '"' && !inS) inD = !inD;
        else if (!inS && !inD) {
          if (ch === '(' || ch === '[') depth++;
          else if (ch === ')' || ch === ']') depth--;
          else if (ch === ',' && depth === 0) {
            parts.push(cur.trim());
            cur = '';
            continue;
          }
        }
        cur += ch;
      }
      if (cur.trim()) parts.push(cur.trim());
      return parts;
    }

    function evalExpr(exprStr) {
      const expr = exprStr.trim();
      if (!expr) return undefined;

      // Range call
      const rangeMatch = expr.match(/^range\((.*)\)$/);
      if (rangeMatch) {
        const args = splitArgs(rangeMatch[1]).map((a) => Number(evalExpr(a)));
        let start = 0;
        let stop = 0;
        let step = 1;
        if (args.length === 1) {
          stop = args[0];
        } else if (args.length === 2) {
          start = args[0];
          stop = args[1];
        } else if (args.length >= 3) {
          start = args[0];
          stop = args[1];
          step = args[2];
        }
        if (!Number.isFinite(start) || !Number.isFinite(stop) || !Number.isFinite(step) || step === 0) {
          throw new Error('Invalid range() arguments');
        }
        const arr = [];
        if (step > 0) {
          for (let v = start; v < stop && arr.length < 200; v += step) arr.push(v);
        } else {
          for (let v = start; v > stop && arr.length < 200; v += step) arr.push(v);
        }
        return arr;
      }

      // List literal
      if (expr.startsWith('[') && expr.endsWith(']')) {
        const inner = expr.slice(1, -1).trim();
        if (!inner) return [];
        return splitArgs(inner).map((item) => evalExpr(item));
      }

      // Safe JS expression translation for Python subset
      // Replace Python keywords & operators outside string literals
      const tokens = [];
      let i = 0;
      while (i < expr.length) {
        const ch = expr[i];
        if (ch === '"' || ch === "'") {
          const quote = ch;
          let j = i + 1;
          while (j < expr.length && expr[j] !== quote) {
            if (expr[j] === '\\') j++;
            j++;
          }
          tokens.push({ type: 'str', val: expr.slice(i, j + 1) });
          i = j + 1;
        } else if (/[A-Za-z_]/.test(ch)) {
          let j = i + 1;
          while (j < expr.length && /[A-Za-z0-9_]/.test(expr[j])) j++;
          tokens.push({ type: 'id', val: expr.slice(i, j) });
          i = j;
        } else {
          tokens.push({ type: 'raw', val: ch });
          i++;
        }
      }

      let jsExpr = '';
      for (let t = 0; t < tokens.length; t++) {
        const tok = tokens[t];
        if (tok.type === 'str') {
          jsExpr += tok.val;
        } else if (tok.type === 'id') {
          if (tok.val === 'True') jsExpr += 'true';
          else if (tok.val === 'False') jsExpr += 'false';
          else if (tok.val === 'None') jsExpr += 'null';
          else if (tok.val === 'and') jsExpr += '&&';
          else if (tok.val === 'or') jsExpr += '||';
          else if (tok.val === 'not') jsExpr += '!';
          else if (tok.val === 'len') jsExpr += '__len';
          else if (tok.val === 'str') jsExpr += 'String';
          else if (tok.val === 'int') jsExpr += 'parseInt';
          else if (tok.val === 'in') {
            throw new Error('Use "in" with for loops or simple expressions.');
          } else {
            if (!(tok.val in env)) {
              throw new Error(`NameError: name '${tok.val}' is not defined`);
            }
            jsExpr += `env[${JSON.stringify(tok.val)}]`;
          }
        } else {
          if (tok.val === '/' && tokens[t + 1] && tokens[t + 1].val === '/') {
            // Integer division fallback handled simply
            jsExpr += '/';
            t++;
          } else {
            jsExpr += tok.val;
          }
        }
      }

      const __len = (v) => (v != null && typeof v.length === 'number' ? v.length : 0);
      try {
        const fn = new Function('env', '__len', `return (${jsExpr});`);
        return fn(env, __len);
      } catch (err) {
        throw new Error(`Expression error in "${expr}": ${err.message}`);
      }
    }

    function formatValue(val) {
      if (val === true) return 'True';
      if (val === false) return 'False';
      if (val === null || val === undefined) return 'None';
      if (Array.isArray(val)) return '[' + val.map((v) => (typeof v === 'string' ? `'${v}'` : formatValue(v))).join(', ') + ']';
      return String(val);
    }

    function collectBlock(lines, startIdx, parentIndent) {
      const block = [];
      let i = startIdx;
      if (i >= lines.length || lines[i].indent <= parentIndent) {
        return { block, nextIdx: i };
      }
      const blockIndent = lines[i].indent;
      while (i < lines.length && lines[i].indent >= blockIndent) {
        block.push(lines[i]);
        i++;
      }
      return { block, nextIdx: i };
    }

    function execBlock(lines) {
      let i = 0;
      while (i < lines.length) {
        tick();
        const line = lines[i];
        const text = line.text;

        if (text === 'pass') {
          i++;
          continue;
        }
        if (text === 'break') {
          return { signal: 'break' };
        }
        if (text === 'continue') {
          return { signal: 'continue' };
        }

        // print(...)
        const printMatch = text.match(/^print\((.*)\)$/);
        if (printMatch) {
          const inner = printMatch[1].trim();
          if (!inner) {
            outputs.push('');
          } else {
            const args = splitArgs(inner).map((a) => formatValue(evalExpr(a)));
            outputs.push(args.join(' '));
          }
          i++;
          continue;
        }

        // if / elif / else chain
        if (text.startsWith('if ') && text.endsWith(':')) {
          const branches = [];
          const firstCond = text.slice(3, -1).trim();
          const firstCollected = collectBlock(lines, i + 1, line.indent);
          branches.push({ cond: firstCond, block: firstCollected.block });
          i = firstCollected.nextIdx;

          while (i < lines.length && lines[i].indent === line.indent) {
            const nextText = lines[i].text;
            if (nextText.startsWith('elif ') && nextText.endsWith(':')) {
              const c = nextText.slice(5, -1).trim();
              const b = collectBlock(lines, i + 1, line.indent);
              branches.push({ cond: c, block: b.block });
              i = b.nextIdx;
            } else if (nextText === 'else:') {
              const b = collectBlock(lines, i + 1, line.indent);
              branches.push({ cond: null, block: b.block });
              i = b.nextIdx;
              break;
            } else {
              break;
            }
          }

          for (const br of branches) {
            if (br.cond === null || Boolean(evalExpr(br.cond))) {
              const res = execBlock(br.block);
              if (res && res.signal) return res;
              break;
            }
          }
          continue;
        }

        // for <var> in <iterable>:
        const forMatch = text.match(/^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+):$/);
        if (forMatch) {
          const varName = forMatch[1];
          const iterableVal = evalExpr(forMatch[2]);
          const collected = collectBlock(lines, i + 1, line.indent);
          i = collected.nextIdx;

          const items = typeof iterableVal === 'string' ? iterableVal.split('') : Array.isArray(iterableVal) ? iterableVal : [];
          for (const item of items) {
            tick();
            env[varName] = item;
            const res = execBlock(collected.block);
            if (res && res.signal === 'break') break;
            // 'continue' naturally advances to next item
          }
          continue;
        }

        // while <cond>:
        const whileMatch = text.match(/^while\s+(.+):$/);
        if (whileMatch) {
          const condExpr = whileMatch[1];
          const collected = collectBlock(lines, i + 1, line.indent);
          i = collected.nextIdx;
          while (Boolean(evalExpr(condExpr))) {
            tick();
            const res = execBlock(collected.block);
            if (res && res.signal === 'break') break;
          }
          continue;
        }

        // Augmented assignment +=, -=, *=
        const augMatch = text.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*(\+=|-=|\*=)\s*(.+)$/);
        if (augMatch) {
          const name = augMatch[1];
          if (!(name in env)) throw new Error(`NameError: name '${name}' is not defined`);
          const rhs = evalExpr(augMatch[3]);
          if (augMatch[2] === '+=') env[name] += rhs;
          else if (augMatch[2] === '-=') env[name] -= rhs;
          else if (augMatch[2] === '*=') env[name] *= rhs;
          i++;
          continue;
        }

        // Simple variable assignment: x = expr
        const assignMatch = text.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/);
        if (assignMatch && !text.includes('==')) {
          env[assignMatch[1]] = evalExpr(assignMatch[2]);
          i++;
          continue;
        }

        throw new Error(`Line ${line.lineNo}: Unsupported syntax "${text}"`);
      }
      return { signal: null };
    }

    try {
      execBlock(parsed);
      return { ok: true, output: outputs, error: null };
    } catch (err) {
      return { ok: false, output: outputs, error: err.message || 'Execution error' };
    }
  }

  // =========================================================================
  // PYTHON SYNTAX HIGHLIGHTER (Pure Vanilla JS, XSS-safe)
  // =========================================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightPython(code) {
    const keywords = new Set(['if', 'elif', 'else', 'for', 'in', 'while', 'break', 'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None']);
    const builtins = new Set(['print', 'range', 'len', 'str', 'int']);
    const lines = String(code || '').split('\n');

    return lines
      .map((line) => {
        let out = '';
        let i = 0;
        while (i < line.length) {
          const ch = line[i];
          if (ch === '#') {
            out += `<span class="tok-comment">${escapeHtml(line.slice(i))}</span>`;
            break;
          }
          if (ch === '"' || ch === "'") {
            const q = ch;
            let j = i + 1;
            while (j < line.length && line[j] !== q) {
              if (line[j] === '\\') j++;
              j++;
            }
            out += `<span class="tok-string">${escapeHtml(line.slice(i, j + 1))}</span>`;
            i = j + 1;
            continue;
          }
          if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
            let j = i + 1;
            while (j < line.length && /[0-9.]/.test(line[j])) j++;
            out += `<span class="tok-number">${escapeHtml(line.slice(i, j))}</span>`;
            i = j;
            continue;
          }
          if (/[A-Za-z_]/.test(ch)) {
            let j = i + 1;
            while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
            const word = line.slice(i, j);
            if (keywords.has(word)) {
              out += `<span class="tok-keyword">${escapeHtml(word)}</span>`;
            } else if (builtins.has(word)) {
              out += `<span class="tok-builtin">${escapeHtml(word)}</span>`;
            } else {
              out += escapeHtml(word);
            }
            i = j;
            continue;
          }
          if (/[=<>!+\-*/%]/.test(ch)) {
            out += `<span class="tok-operator">${escapeHtml(ch)}</span>`;
            i++;
            continue;
          }
          out += escapeHtml(ch);
          i++;
        }
        return out || ' ';
      })
      .join('\n');
  }

  // =========================================================================
  // ADAPTIVE LEARNING & WEAKNESS DETECTION ENGINE
  // =========================================================================
  const MASTERY_CONFIG = {
    thresholds: {
      masteredMin: 85,
      learningMin: 60,
      needsPracticeMin: 40
    },
    weights: {
      accuracy: 0.72,
      recencyDecay: 0.78,
      recentWindow: 6,
      attemptPenalty: 7,
      repeatedErrorPenalty: 9,
      hintPenalty: 6,
      slowThresholdMs: 25000,
      fastThresholdMs: 7000,
      slowPenalty: 4,
      fastBonus: 4,
      consistencyBonusMax: 8
    },
    difficultyMultipliers: {
      Beginner: 0.94,
      Easy: 0.97,
      Intermediate: 1.0,
      Advanced: 1.05,
      Expert: 1.1
    },
    minAttemptsForInsight: 2,
    minTotalEventsForDashboard: 3
  };

  const DIFFICULTY_LEVELS = ['Beginner', 'Easy', 'Intermediate', 'Advanced', 'Expert'];
  const ADAPTIVE_THEMES = ['Games', 'Daily life', 'Shopping', 'College', 'Technology', 'Sports'];
  const TEACHING_APPROACHES = [
    { id: 'simple', label: '1. Simple Explanation' },
    { id: 'analogy', label: '2. Real-Life Analogy' },
    { id: 'visual', label: '3. Visual Flowchart' },
    { id: 'guided', label: '4. Step-by-Step Guide' }
  ];

  const CONCEPTS = [
    {
      id: 'booleans',
      title: 'Boolean Conditions',
      shortTitle: 'Booleans',
      moduleId: 'mod08',
      prerequisites: [],
      importance: 5,
      baseDifficulty: 1,
      lessonIds: ['m8_l1'],
      misconceptions: {
        bool_quotes: 'Quoting True/False turns them into text strings instead of Booleans.',
        bool_case: 'True and False must always start with a capital letter in Python.'
      },
      approaches: {
        simple:
          'A Boolean is the simplest yes/no switch in Python. Every condition you write—like score > 10 or is_sunny—shrinks down to just True or False.',
        analogy:
          'Think of a light switch on a bedroom wall: it cannot be "maybe on". It is strictly ON (True) or OFF (False).',
        visual:
          '[Expression: temp > 25]\n          |\n   (28 > 25 ?)\n     /       \\\n   True     False',
        guided: [
          'Step 1: Write True or False with capital T and F and NO quotes.',
          'Step 2: Any comparison like 10 > 3 automatically produces a Boolean.',
          'Step 3: Store Booleans in flag variables like is_ready = True so if statements stay easy to read.'
        ]
      },
      themeExamples: {
        Games: 'has_key = True\nhealth = 80\nprint(health > 0)\nprint(has_key)',
        'Daily life': 'is_raining = False\ntemp = 24\nprint(temp >= 20)',
        Shopping: 'in_stock = True\nprice = 15\nprint(price <= 20)',
        College: 'submitted = True\ngrade = 91\nprint(grade >= 60)',
        Technology: 'wifi_on = True\nbattery = 18\nprint(battery < 20)',
        Sports: 'match_won = True\ngoals = 3\nprint(goals > 2)'
      }
    },
    {
      id: 'comparisons',
      title: 'Comparison Operators',
      shortTitle: 'Comparisons',
      moduleId: 'mod08',
      prerequisites: ['booleans'],
      importance: 5,
      baseDifficulty: 1,
      lessonIds: ['m8_l6', 'm8_l8'],
      misconceptions: {
        assign_vs_eq: 'Using single = (assignment) instead of == (equality test) inside conditions.',
        boundary_inclusive: 'Confusing > (strictly greater) with >= (greater than or equal).'
      },
      approaches: {
        simple:
          'Comparison operators ask Python questions about two values: == asks "are they equal?", != asks "are they different?", and >= includes the exact boundary.',
        analogy:
          'Single = is putting a sticker on a box ("score = 10"). Double == is holding up two boxes to check if they match ("score == 10").',
        visual:
          'Single  =  :  Store value   [x = 5]\nDouble  == :  Check match?  [x == 5] -> True/False\nNot Eq  != :  Different?    [x != 5] -> True/False',
        guided: [
          'Step 1: Never use single = inside an if condition—Python expects == for equality.',
          'Step 2: Use >= or <= whenever the boundary value itself should pass (e.g., age >= 18 allows 18).',
          'Step 3: Test boundary numbers right on the edge (17, 18, 19) to catch off-by-one bugs.'
        ]
      },
      themeExamples: {
        Games: 'level = 10\nif level == 10:\n    print("Boss Stage!")',
        'Daily life': 'age = 18\nif age >= 18:\n    print("Eligible to vote")',
        Shopping: 'cart_total = 50\nif cart_total >= 50:\n    print("Free shipping!")',
        College: 'attendance = 75\nif attendance >= 75:\n    print("Exam eligible")',
        Technology: 'pins_match = 1234 != 9999\nprint("Different PIN:", pins_match)',
        Sports: 'finish_time = 12\nif finish_time <= 12:\n    print("Qualified!")'
      }
    },
    {
      id: 'if_else',
      title: 'If / Else Statements',
      shortTitle: 'If / Else',
      moduleId: 'mod08',
      prerequisites: ['booleans', 'comparisons'],
      importance: 5,
      baseDifficulty: 2,
      lessonIds: ['m8_l2', 'm8_l3'],
      misconceptions: {
        missing_colon: 'Forgetting the colon (:) at the end of if or else lines.',
        else_condition: 'Writing a condition after else: — else catches every remaining False case.',
        indentation: 'Forgetting 4-space indentation under if or else blocks.'
      },
      approaches: {
        simple:
          'if-else creates a clean fork in the road: when the if condition is True, Python runs the top indented block; otherwise, else runs the backup block.',
        analogy:
          'Think of a locked door: IF you have the key, open the door; ELSE ring the doorbell. You never do both at the same time.',
        visual:
          '[if condition:] --True--> [Run if block]\n       |\n     False\n       v\n   [else:] ------------> [Run else block]',
        guided: [
          'Step 1: Start with "if <condition>:" and end with a colon.',
          'Step 2: Indent the action lines by 4 spaces.',
          'Step 3: Align "else:" directly under "if" with NO condition after else.'
        ]
      },
      themeExamples: {
        Games: 'coins = 40\nif coins >= 50:\n    print("Bought Shield")\nelse:\n    print("Need more coins")',
        'Daily life': 'umbrella = True\nif umbrella:\n    print("Walk outside")\nelse:\n    print("Wait indoors")',
        Shopping: 'budget = 30\nitem_cost = 45\nif budget >= item_cost:\n    print("Purchased")\nelse:\n    print("Over budget")',
        College: 'score = 68\nif score >= 50:\n    print("Pass")\nelse:\n    print("Retake")',
        Technology: 'dark_mode = True\nif dark_mode:\n    print("Night Theme")\nelse:\n    print("Day Theme")',
        Sports: 'stamina = 15\nif stamina >= 20:\n    print("Sprint!")\nelse:\n    print("Recover")'
      }
    },
    {
      id: 'elif',
      title: 'Elif Statements',
      shortTitle: 'Elif Chains',
      moduleId: 'mod08',
      prerequisites: ['if_else'],
      importance: 4,
      baseDifficulty: 2,
      lessonIds: ['m8_l4', 'm8_l9'],
      misconceptions: {
        elif_order: 'Checking broader thresholds before stricter ones (e.g., >= 50 before >= 90).',
        multiple_branches: 'Assuming multiple elif branches can execute in a single pass.'
      },
      approaches: {
        simple:
          'elif means "else if". Python walks down the ladder from top to bottom and stops at the VERY FIRST condition that is True.',
        analogy:
          'Like coins falling down a coin sorter: a coin drops through holes too small until it fits the first matching slot, and never reaches slots below.',
        visual:
          'if score >= 90    -> A (stops!)\n  | False\nelif score >= 75  -> B (stops!)\n  | False\nelse              -> C',
        guided: [
          'Step 1: Always test highest/strictest ranges first when chaining >= checks.',
          'Step 2: Once any if or elif matches, Python skips every remaining elif and else.',
          'Step 3: Add a trailing else: to handle unexpected or fallback cases cleanly.'
        ]
      },
      themeExamples: {
        Games: 'xp = 380\nif xp >= 500:\n    print("Gold Rank")\nelif xp >= 250:\n    print("Silver Rank")\nelse:\n    print("Bronze Rank")',
        'Daily life': 'hour = 14\nif hour < 12:\n    print("Morning")\nelif hour < 18:\n    print("Afternoon")\nelse:\n    print("Evening")',
        Shopping: 'spend = 120\nif spend >= 100:\n    print("20% Off")\nelif spend >= 50:\n    print("10% Off")\nelse:\n    print("Standard Price")',
        College: 'gpa = 3.6\nif gpa >= 3.8:\n    print("Summa")\nelif gpa >= 3.5:\n    print("Honors")\nelse:\n    print("Good Standing")',
        Technology: 'ping = 45\nif ping < 30:\n    print("Ultra Fast")\nelif ping < 80:\n    print("Smooth")\nelse:\n    print("Laggy")',
        Sports: 'place = 2\nif place == 1:\n    print("Gold")\nelif place == 2:\n    print("Silver")\nelse:\n    print("Bronze")'
      }
    },
    {
      id: 'logical_ops',
      title: 'Logical Operators (and, or, not)',
      shortTitle: 'Logical Ops',
      moduleId: 'mod08',
      prerequisites: ['booleans', 'comparisons'],
      importance: 5,
      baseDifficulty: 3,
      lessonIds: ['m8_l7'],
      misconceptions: {
        and_vs_or: 'Confusing "and" (both must be True) with "or" (at least one True).',
        range_and_syntax: 'Writing "num == 10 and 20" instead of repeating the variable on both sides.',
        not_precedence: 'Misreading "not" before a Boolean flag.'
      },
      approaches: {
        simple:
          'Use "and" when EVERY rule must pass, "or" when ANY ONE rule is enough, and "not" to flip True into False (or False into True).',
        analogy:
          'Boarding a plane requires passport AND ticket (both mandatory). Paying at a cafe takes cash OR card (either works).',
        visual:
          'A and B : True ONLY if A=True AND B=True\nA or  B : True if A=True OR B=True (or both)\nnot A   : Flips True <-> False',
        guided: [
          'Step 1: Evaluate the left condition to True/False.',
          'Step 2: Evaluate the right condition to True/False—always write full comparisons on each side (x >= 10 and x <= 20).',
          'Step 3: Apply "not" first, then "and", then "or" (or add parentheses to make grouping obvious).'
        ]
      },
      themeExamples: {
        Games: 'has_key = True\nlevel = 6\nif has_key and level >= 5:\n    print("Dungeon Open!")',
        'Daily life': 'is_weekend = True\nis_holiday = False\nif is_weekend or is_holiday:\n    print("Sleep in!")',
        Shopping: 'is_member = False\ncart = 85\nif is_member or cart >= 75:\n    print("Discount Applied")',
        College: 'credits = 15\non_probation = False\nif credits >= 12 and not on_probation:\n    print("Full-time Scholar")',
        Technology: 'battery = 90\nwifi = True\nif wifi and battery > 20:\n    print("Syncing Cloud")',
        Sports: 'cleared_height = True\nfouls = 0\nif cleared_height and fouls == 0:\n    print("Valid Jump!")'
      }
    },
    {
      id: 'nested_if',
      title: 'Nested If Statements',
      shortTitle: 'Nested If',
      moduleId: 'mod08',
      prerequisites: ['if_else'],
      importance: 4,
      baseDifficulty: 3,
      lessonIds: ['m8_l5'],
      misconceptions: {
        nested_indent: 'Misaligning the inner else with the outer if instead of the inner if.',
        outer_false_skipped: 'Expecting inner conditions to run even when the outer if is False.'
      },
      approaches: {
        simple:
          'A nested if is an if statement sitting inside another if block. Python will only even LOOK at the inner check if the outer check passed first.',
        analogy:
          'Think of two locked security gates: Gate 1 checks your ticket. Only if Gate 1 opens do you reach Gate 2 to check VIP access.',
        visual:
          '[Outer if: has_ticket?] --False--> (Skips everything inside!)\n         |\n       True\n         v\n  [Inner if: age >= 18?]\n     /            \\\n   True          False\n  "VIP"        "Standard"',
        guided: [
          'Step 1: Trace the outer condition first. If False, skip the entire indented inner block.',
          'Step 2: Count spaces—4 spaces for outer block, 8 spaces for inner block.',
          'Step 3: Match each "else:" vertically with the exact "if" at that same column.'
        ]
      },
      themeExamples: {
        Games: 'logged_in = True\nrank = 12\nif logged_in:\n    if rank >= 10:\n        print("Ranked Arena")\n    else:\n        print("Casual Arena")',
        'Daily life': 'have_umbrella = True\nis_windy = False\nif have_umbrella:\n    if not is_windy:\n        print("Open umbrella")',
        Shopping: 'in_stock = True\nis_vip = True\nif in_stock:\n    if is_vip:\n        print("Express Ship")',
        College: 'enrolled = True\nprereq_done = True\nif enrolled:\n    if prereq_done:\n        print("Registered")',
        Technology: 'server_up = True\nauth_ok = False\nif server_up:\n    if auth_ok:\n        print("Access Granted")\n    else:\n        print("Invalid Token")',
        Sports: 'fit_to_play = True\nis_starter = True\nif fit_to_play:\n    if is_starter:\n        print("Starting Lineup")'
      }
    },
    {
      id: 'for_loops',
      title: 'For Loops & range()',
      shortTitle: 'For Loops',
      moduleId: 'mod09',
      prerequisites: ['booleans'],
      importance: 5,
      baseDifficulty: 2,
      lessonIds: ['m9_l1', 'm9_l2', 'm9_l3', 'm9_l4', 'm9_l8'],
      misconceptions: {
        range_stop_exclusive: 'Assuming range(1, 5) or range(4) includes the stop number itself.',
        range_start_zero: 'Thinking single-argument range(4) starts at 1 instead of 0.'
      },
      approaches: {
        simple:
          'A for loop with range(start, stop, step) repeats indented code cleanly. Remember: start is included, stop is ALWAYS excluded (stops right before stop).',
        analogy:
          'Think of bus stops numbered 0, 1, 2, 3, 4: saying "get off BEFORE stop 4" means you ride through stops 0, 1, 2, and 3.',
        visual:
          'range(1, 5) -> [1] -> [2] -> [3] -> [4]  X stops before 5!\nrange(4)    -> [0] -> [1] -> [2] -> [3]  (4 items starting at 0)',
        guided: [
          'Step 1: One argument range(n) starts at 0 and runs n times (0 to n-1).',
          'Step 2: Two arguments range(a, b) starts at a and stops right BEFORE b.',
          'Step 3: Negative step like range(5, 0, -1) counts backwards down to 1.'
        ]
      },
      themeExamples: {
        Games: 'for wave in range(1, 4):\n    print("Wave", wave)',
        'Daily life': 'for lap in range(1, 5):\n    print("Morning step", lap)',
        Shopping: 'for item_no in range(1, 4):\n    print("Scan item", item_no)',
        College: 'for week in range(1, 5):\n    print("Lecture Week", week)',
        Technology: 'for retry in range(3):\n    print("Ping attempt", retry)',
        Sports: 'for round_no in range(1, 4):\n    print("Round", round_no)'
      }
    },
    {
      id: 'sequence_loops',
      title: 'Iterating Lists, Strings & Accumulators',
      shortTitle: 'Sequence Loops',
      moduleId: 'mod09',
      prerequisites: ['for_loops'],
      importance: 4,
      baseDifficulty: 3,
      lessonIds: ['m9_l5', 'm9_l6', 'm9_l9'],
      misconceptions: {
        accumulator_reset: 'Resetting total = 0 inside the loop instead of initializing before the loop.',
        string_spaces: 'Forgetting that spaces/punctuation count as iterations when looping over strings.'
      },
      approaches: {
        simple:
          'A for loop walks straight through every element in a list or character in a string one by one—no index math needed. Put accumulators like total = 0 BEFORE the loop starts.',
        analogy:
          'Scanning groceries into a total bill: you clear the register screen to $0 BEFORE scanning the first item, then add each item price as it passes.',
        visual:
          'total = 0                  <-- Set ONCE before loop\nfor price in [10, 5, 2]:\n    total += price         <-- Adds 10 -> 15 -> 17\nprint(total)               <-- Unindented: prints 17',
        guided: [
          'Step 1: Use "for item in my_list:" to visit each element left-to-right.',
          'Step 2: Initialize counters/totals before the loop header, never inside.',
          'Step 3: Unindent print(total) after the loop to display only the final sum.'
        ]
      },
      themeExamples: {
        Games: 'scores = [20, 35, 15]\ntotal = 0\nfor s in scores:\n    total += s\nprint("Score:", total)',
        'Daily life': 'tasks = ["Cook", "Read", "Walk"]\nfor t in tasks:\n    print("Done:", t)',
        Shopping: 'prices = [12, 8, 5]\nbill = 0\nfor p in prices:\n    bill += p\nprint("Total:", bill)',
        College: 'word = "DATA"\nfor ch in word:\n    print(ch)',
        Technology: 'ports = [80, 443]\nfor p in ports:\n    print("Open port:", p)',
        Sports: 'points = [3, 2, 3]\ntotal = 0\nfor pt in points:\n    total += pt\nprint("Points:", total)'
      }
    },
    {
      id: 'nested_loops',
      title: 'Nested Loops & Grids',
      shortTitle: 'Nested Loops',
      moduleId: 'mod09',
      prerequisites: ['for_loops'],
      importance: 3,
      baseDifficulty: 4,
      lessonIds: ['m9_l7'],
      misconceptions: {
        nested_loop_count: 'Adding outer + inner counts instead of multiplying outer × inner.',
        same_loop_var: 'Using the exact same variable name i for both outer and inner loops.'
      },
      approaches: {
        simple:
          'In a nested loop, EVERY single step of the outer loop triggers a FULL run of the inner loop from start to finish.',
        analogy:
          'Like a clock: for each 1 step of the hour hand, the minute hand completes all 60 steps around the dial.',
        visual:
          'Outer row=0 -> Inner col: 0, 1, 2\nOuter row=1 -> Inner col: 0, 1, 2\nTotal cells = rows x cols (2 x 3 = 6)',
        guided: [
          'Step 1: Give outer and inner loops distinct names like row and col.',
          'Step 2: Trace row = 0 through EVERY col before moving to row = 1.',
          'Step 3: Total iterations equal outer_count * inner_count.'
        ]
      },
      themeExamples: {
        Games: 'for row in range(2):\n    for col in range(3):\n        print(row, col)',
        'Daily life': 'for day in ["Mon", "Tue"]:\n    for meal in ["AM", "PM"]:\n        print(day, meal)',
        Shopping: 'for aisle in range(1, 3):\n    for shelf in range(1, 3):\n        print(aisle, shelf)',
        College: 'for sem in range(1, 3):\n    for exam in range(1, 3):\n        print("Sem", sem, "Exam", exam)',
        Technology: 'for x in range(2):\n    for y in range(2):\n        print("Pixel:", x, y)',
        Sports: 'for set_no in range(1, 3):\n    for rep in range(1, 4):\n        print("Set", set_no, "Rep", rep)'
      }
    },
    {
      id: 'loop_control',
      title: 'Loop Control (break, continue, pass)',
      shortTitle: 'Loop Control',
      moduleId: 'mod10',
      prerequisites: ['for_loops', 'if_else'],
      importance: 5,
      baseDifficulty: 4,
      lessonIds: ['m10_l1', 'm10_l2', 'm10_l3', 'm10_l4', 'm10_l5', 'm10_l6', 'm10_l7', 'm10_l8'],
      misconceptions: {
        break_vs_continue: 'Using break when wanting to skip just one item (continue), or vice versa.',
        pass_skips: 'Thinking pass skips the rest of the iteration like continue.'
      },
      approaches: {
        simple:
          'break exits the entire loop right now; continue skips ONLY the rest of the current turn and keeps looping; pass does nothing—it is just a valid empty placeholder.',
        analogy:
          'Listening to a playlist: continue = press "Next Song" (skip one track); break = press "Stop" (turn music off completely); pass = stare at the player without pressing anything.',
        visual:
          'break    -> [EXITS LOOP IMMEDIATELY]\ncontinue -> [SKIPS DOWNWARD LINES -> NEXT ITEM]\npass     -> [DOES NOTHING -> RUNS LINES BELOW]',
        guided: [
          'Step 1: Check if a statement appears BEFORE or AFTER break/continue in the loop body.',
          'Step 2: When filtering bad items while keeping good ones, use continue.',
          'Step 3: When stopping a search early on first match, use break.'
        ]
      },
      themeExamples: {
        Games: 'for hp in [50, 20, 0, 10]:\n    if hp == 0:\n        print("Game Over")\n        break\n    print("HP:", hp)',
        'Daily life': 'for task in ["Email", "Spam", "Call"]:\n    if task == "Spam":\n        continue\n    print("Do:", task)',
        Shopping: 'for price in [10, -5, 25]:\n    if price < 0:\n        continue\n    print("Valid:", price)',
        College: 'for grade in [80, 95, 70]:\n    if grade >= 90:\n        print("Found A!")\n        break',
        Technology: 'for status in [200, 500, 200]:\n    if status == 500:\n        print("Alert!")\n        break',
        Sports: 'for lap in [1, 2, 3, 4]:\n    if lap == 2:\n        continue\n    print("Timed lap:", lap)'
      }
    }
  ];

  const CHALLENGE_CONCEPT_MAP = {
    ch1: 'if_else',
    ch2: 'for_loops',
    ch3: 'loop_control',
    ch4: 'comparisons',
    ch5: 'for_loops',
    ch6: 'loop_control',
    ch7: 'elif',
    ch8: 'sequence_loops',
    ch9: 'loop_control',
    ch10: 'nested_loops',
    ch11: 'logical_ops',
    ch12: 'loop_control'
  };

  const SMART_QUESTION_BANK = [
    // --- booleans ---
    {
      id: 'sq_bool_1',
      conceptId: 'booleans',
      subtopic: 'Truth Values',
      difficulty: 'Beginner',
      format: 'mcq',
      theme: 'Technology',
      prompt: 'Which assignment creates an actual Python Boolean variable?',
      code: '# Choose the valid Boolean assignment',
      options: ['is_online = True', 'is_online = "True"', 'is_online = true'],
      correctIndex: 0,
      expectedAnswer: 'is_online = True',
      explanation: 'Python Booleans are capitalized True and False without quotation marks.',
      wrongReasons: [
        'Correct! True without quotes is a bool value.',
        'Quotes turn "True" into a string (str), not a Boolean.',
        'Lowercase "true" raises a NameError in Python.'
      ],
      misconception: 'bool_quotes',
      hint: 'Booleans start with an uppercase letter and never use quotes.'
    },
    {
      id: 'sq_bool_2',
      conceptId: 'booleans',
      subtopic: 'Boolean Expressions',
      difficulty: 'Easy',
      format: 'predict_output',
      theme: 'Games',
      prompt: 'Predict what this snippet prints:',
      code: 'shield = 40\nis_broken = shield <= 0\nprint(is_broken)',
      options: ['False', 'True', '0'],
      correctIndex: 0,
      expectedAnswer: 'False',
      explanation: '40 <= 0 is False, so is_broken stores the Boolean False.',
      wrongReasons: [
        'Correct! 40 is not less than or equal to 0.',
        'shield is 40, which is above 0.',
        'Comparisons produce True or False, not 0.'
      ],
      misconception: 'bool_quotes',
      hint: 'Check whether 40 <= 0 is True or False.'
    },
    // --- comparisons ---
    {
      id: 'sq_comp_1',
      conceptId: 'comparisons',
      subtopic: 'Equality vs Assignment',
      difficulty: 'Beginner',
      format: 'find_error',
      theme: 'Games',
      prompt: 'Click the line that contains a comparison operator bug:',
      codeLines: ['lives = 3', 'if lives = 3:', '    print("Full hearts")'],
      errorLineIndex: 1,
      expectedAnswer: 'Line 2: if lives = 3:',
      explanation: 'Line 2 uses single = (assignment) instead of == (equality comparison) inside an if condition.',
      wrongReasons: [
        'Line 1 correctly assigns 3 to lives.',
        'Correct! Inside conditions you must write lives == 3.',
        'Line 3 has valid print syntax and indentation.'
      ],
      misconception: 'assign_vs_eq',
      hint: 'Look closely at how equality is checked on line 2.'
    },
    {
      id: 'sq_comp_2',
      conceptId: 'comparisons',
      subtopic: 'Fill Comparison Operator',
      difficulty: 'Easy',
      format: 'fill_blank',
      theme: 'Shopping',
      prompt: 'Fill in the missing operator so orders of 50 or more get free shipping:',
      code: 'total = 50\nif total ___ 50:\n    print("Free shipping")',
      acceptedAnswers: ['>=', '=='],
      expectedAnswer: '>=',
      explanation: 'Use >= (greater than or equal to) so exact 50 and any higher total qualify.',
      wrongReasons: ['Using > would exclude an order of exactly 50!'],
      misconception: 'boundary_inclusive',
      hint: 'Which 2-character operator means "greater than or equal to"?'
    },
    // --- if_else ---
    {
      id: 'sq_ifelse_1',
      conceptId: 'if_else',
      subtopic: 'If-Else Syntax',
      difficulty: 'Beginner',
      format: 'debug_code',
      theme: 'Daily life',
      prompt: 'Fix the missing punctuation and run this snippet so it prints "Warm enough":',
      starterCode: 'temp = 24\nif temp >= 20\n    print("Warm enough")\nelse:\n    print("Bring a coat")',
      expectedOutput: 'Warm enough',
      explanation: 'Adding the colon (:) after if temp >= 20 fixes the SyntaxError so the block runs cleanly.',
      wrongReasons: ['Every if header in Python must end with a colon (:).'],
      misconception: 'missing_colon',
      hint: 'Check the end of line 2 right after 20.'
    },
    {
      id: 'sq_ifelse_2',
      conceptId: 'if_else',
      subtopic: 'Flow Order',
      difficulty: 'Easy',
      format: 'drag_drop',
      theme: 'College',
      prompt: 'Arrange these Python lines in the exact order to check if score >= 50:',
      blocks: ['score = 72', 'if score >= 50:', '    print("Pass")', 'else:', '    print("Retry")'],
      expectedAnswer: 'score = 72 | if score >= 50: |     print("Pass") | else: |     print("Retry")',
      explanation: 'Assign score first, then open if score >= 50: with its indented print, followed by else: and its indented fallback.',
      wrongReasons: ['else: must come AFTER the if block and align at the same left margin as if.'],
      misconception: 'else_condition',
      hint: 'Start with the variable assignment, then if, then else.'
    },
    // --- elif ---
    {
      id: 'sq_elif_1',
      conceptId: 'elif',
      subtopic: 'Branch Ordering',
      difficulty: 'Intermediate',
      format: 'find_error',
      theme: 'College',
      prompt: 'A student wants score = 95 to print "A", but this code prints "C". Click the problematic condition line:',
      codeLines: ['score = 95', 'if score >= 50:', '    print("C")', 'elif score >= 90:', '    print("A")'],
      errorLineIndex: 1,
      expectedAnswer: 'Line 2: if score >= 50:',
      explanation: 'Because 95 >= 50 is True first, Python prints "C" and skips elif score >= 90! Always check >= 90 before >= 50.',
      wrongReasons: [
        'Line 1 simply sets score = 95.',
        'Correct! Testing >= 50 first traps scores >= 90 in the C branch.',
        'print("C") itself is valid syntax; the branch condition order above it caused the bug.'
      ],
      misconception: 'elif_order',
      hint: 'Which line matches 95 too early?'
    },
    {
      id: 'sq_elif_2',
      conceptId: 'elif',
      subtopic: 'Elif Ladder Trace',
      difficulty: 'Easy',
      format: 'real_world',
      theme: 'Shopping',
      prompt: 'An online store runs this discount check for spend = 65. What discount message appears?',
      code: 'spend = 65\nif spend >= 100:\n    print("20% Off")\nelif spend >= 50:\n    print("10% Off")\nelse:\n    print("No Discount")',
      options: ['20% Off', '10% Off', 'No Discount'],
      correctIndex: 1,
      expectedAnswer: '10% Off',
      explanation: '65 >= 100 is False, then 65 >= 50 is True, so it prints "10% Off" and exits.',
      wrongReasons: [
        '65 is less than 100.',
        'Correct! elif spend >= 50 matches first.',
        'else only runs if both 100 and 50 checks fail.'
      ],
      misconception: 'multiple_branches',
      hint: 'Trace from top to bottom: stop at the first True condition.'
    },
    // --- logical_ops ---
    {
      id: 'sq_logic_1',
      conceptId: 'logical_ops',
      subtopic: 'and vs or',
      difficulty: 'Easy',
      format: 'mcq',
      theme: 'Sports',
      prompt: 'To enter the finals, an athlete needs points >= 10 AND fouls == 0. Which line matches this rule?',
      code: 'points = 12\nfouls = 1',
      options: [
        'if points >= 10 and fouls == 0:',
        'if points >= 10 or fouls == 0:',
        'if points >= 10 and not fouls == 0:'
      ],
      correctIndex: 0,
      expectedAnswer: 'if points >= 10 and fouls == 0:',
      explanation: '"and" requires BOTH points >= 10 and fouls == 0 to be True. Using "or" would let someone with fouls in!',
      wrongReasons: [
        'Correct! Both conditions must hold together using "and".',
        '"or" lets athletes qualify even when fouls != 0.',
        '"not fouls == 0" checks that they DO have fouls!'
      ],
      misconception: 'and_vs_or',
      hint: 'Do BOTH rules need to be True, or just one?'
    },
    {
      id: 'sq_logic_2',
      conceptId: 'logical_ops',
      subtopic: 'Compound Truth Table',
      difficulty: 'Intermediate',
      format: 'predict_output',
      theme: 'Games',
      prompt: 'Predict the exact output:',
      code: 'has_ticket = False\nis_vip = True\nif has_ticket or is_vip:\n    print("Welcome")\nelse:\n    print("Denied")',
      options: ['Welcome', 'Denied', 'Error'],
      correctIndex: 0,
      expectedAnswer: 'Welcome',
      explanation: 'With "or", only ONE condition needs to be True. Since is_vip is True, False or True becomes True.',
      wrongReasons: [
        'Correct! "or" succeeds whenever at least one side is True.',
        'Denied would only happen if you used "and" instead of "or".',
        'The syntax is completely valid.'
      ],
      misconception: 'and_vs_or',
      hint: 'Remember: False or True evaluates to True.'
    },
    {
      id: 'sq_logic_3',
      conceptId: 'logical_ops',
      subtopic: 'Fill Logical Keyword',
      difficulty: 'Medium',
      format: 'fill_blank',
      theme: 'Technology',
      prompt: 'Fill in the blank so BOTH wifi and battery > 20 must be True to sync:',
      code: 'wifi = True\nbattery = 10\nif wifi ___ battery > 20:\n    print("Syncing")',
      acceptedAnswers: ['and'],
      expectedAnswer: 'and',
      explanation: 'Use "and" so syncing only starts when wifi is True AND battery > 20.',
      wrongReasons: ['Using "or" would still sync at 10% battery as long as wifi is True!'],
      misconception: 'and_vs_or',
      hint: 'Enter the lowercase Python keyword requiring both conditions.'
    },
    {
      id: 'sq_logic_4',
      conceptId: 'logical_ops',
      subtopic: 'Write Compound Condition',
      difficulty: 'Advanced',
      format: 'write_code',
      theme: 'Daily life',
      prompt: 'Write Python code with age = 22 and has_id = True that prints "Approved" only if age >= 18 and has_id:',
      starterCode: 'age = 22\nhas_id = True\n# Add your if statement below\n',
      expectedOutput: 'Approved',
      requiredPatterns: ['and'],
      explanation: 'Writing if age >= 18 and has_id: tests both criteria cleanly and prints "Approved".',
      wrongReasons: ['Make sure both age >= 18 and has_id are checked with "and" and print("Approved") is indented.'],
      misconception: 'and_vs_or',
      hint: 'Write: if age >= 18 and has_id: then indent print("Approved").'
    },
    // --- nested_if ---
    {
      id: 'sq_nest_1',
      conceptId: 'nested_if',
      subtopic: 'Outer Condition Skipped',
      difficulty: 'Easy',
      format: 'predict_output',
      theme: 'Games',
      prompt: 'What is printed when has_key = False?',
      code: 'has_key = False\nlevel = 10\nif has_key:\n    if level >= 5:\n        print("Chest Open")\n    else:\n        print("Low Level")\nelse:\n    print("Locked")',
      options: ['Locked', 'Chest Open', 'Low Level'],
      correctIndex: 0,
      expectedAnswer: 'Locked',
      explanation: 'When has_key is False, Python never enters the inner if at all—it jumps straight to the outer else and prints "Locked".',
      wrongReasons: [
        'Correct! Outer False skips the entire inner if/else.',
        'Even though level is 10, has_key is False so the inner if is never reached.',
        'The inner else only runs if has_key is True AND level < 5.'
      ],
      misconception: 'outer_false_skipped',
      hint: 'Evaluate the outer "if has_key:" before looking inside.'
    },
    {
      id: 'sq_nest_2',
      conceptId: 'nested_if',
      subtopic: 'Nested Indentation',
      difficulty: 'Intermediate',
      format: 'drag_drop',
      theme: 'Shopping',
      prompt: 'Arrange the lines in proper nested order (outer check: in_stock, inner check: is_vip):',
      blocks: ['in_stock = True', 'is_vip = True', 'if in_stock:', '    if is_vip:', '        print("Priority")'],
      expectedAnswer: 'in_stock = True | is_vip = True | if in_stock: |     if is_vip: |         print("Priority")',
      explanation: 'Initialize both flags first, then 0-space outer if, 4-space inner if, and 8-space print.',
      wrongReasons: ['Inner print must be indented 8 spaces under the 4-space inner if.'],
      misconception: 'nested_indent',
      hint: 'Watch the 0 -> 4 -> 8 space indentation staircase.'
    },
    {
      id: 'sq_nest_3',
      conceptId: 'nested_if',
      subtopic: 'Fix Indentation Bug',
      difficulty: 'Medium',
      format: 'debug_code',
      theme: 'College',
      prompt: 'Fix the outer/inner indentation or logic so it prints "Graduated":',
      starterCode: 'credits = 120\npassed_capstone = True\nif credits >= 120:\nif passed_capstone:\n        print("Graduated")',
      expectedOutput: 'Graduated',
      explanation: 'The inner "if passed_capstone:" must be indented 4 spaces inside the outer if block.',
      wrongReasons: ['Indent "if passed_capstone:" by 4 spaces under "if credits >= 120:".'],
      misconception: 'nested_indent',
      hint: 'Line 4 needs 4 leading spaces so it sits inside the outer if.'
    },
    // --- for_loops ---
    {
      id: 'sq_loop_1',
      conceptId: 'for_loops',
      subtopic: 'Exclusive Stop Bound',
      difficulty: 'Beginner',
      format: 'predict_output',
      theme: 'Sports',
      prompt: 'What numbers does this loop print?',
      code: 'for round_no in range(1, 4):\n    print(round_no)',
      options: ['1, 2, 3', '1, 2, 3, 4', '0, 1, 2, 3'],
      correctIndex: 0,
      expectedAnswer: '1, 2, 3',
      explanation: 'range(1, 4) starts at 1 (inclusive) and stops right before 4 (exclusive), giving 1, 2, 3.',
      wrongReasons: [
        'Correct! 4 is excluded.',
        'Stop value 4 is never included in Python range().',
        'It starts at 1 because start=1 was provided.'
      ],
      misconception: 'range_stop_exclusive',
      hint: 'Stop value is always excluded in range(start, stop).'
    },
    {
      id: 'sq_loop_2',
      conceptId: 'for_loops',
      subtopic: 'Write Countdown Loop',
      difficulty: 'Intermediate',
      format: 'write_code',
      theme: 'Games',
      prompt: 'Write a for loop using range() that prints 3, 2, 1 (one number per line):',
      starterCode: '# Print 3, 2, 1 using a negative step\n',
      expectedOutput: '3\n2\n1',
      requiredPatterns: ['for', 'range('],
      explanation: 'for i in range(3, 0, -1): starts at 3, counts down by -1, and stops before 0.',
      wrongReasons: ['Use range(3, 0, -1) so 1 is included and 0 is the exclusive stop.'],
      misconception: 'range_stop_exclusive',
      hint: 'Try for i in range(3, 0, -1): followed by print(i).'
    },
    // --- sequence_loops ---
    {
      id: 'sq_seq_1',
      conceptId: 'sequence_loops',
      subtopic: 'Accumulator Placement',
      difficulty: 'Intermediate',
      format: 'find_error',
      theme: 'Shopping',
      prompt: 'This loop tries to sum prices [10, 5, 3], but only outputs 3! Click the misplaced line:',
      codeLines: ['for p in [10, 5, 3]:', '    total = 0', '    total += p', 'print(total)'],
      errorLineIndex: 1,
      expectedAnswer: 'Line 2: total = 0',
      explanation: 'Putting total = 0 INSIDE the loop resets total back to 0 on every item! Move total = 0 above the loop.',
      wrongReasons: [
        'Looping over [10, 5, 3] is correct.',
        'Correct! Initializing total = 0 inside the loop erases earlier additions.',
        'total += p is fine once total is initialized outside.'
      ],
      misconception: 'accumulator_reset',
      hint: 'Which line keeps erasing the running sum every turn?'
    },
    {
      id: 'sq_seq_2',
      conceptId: 'sequence_loops',
      subtopic: 'Looping Strings',
      difficulty: 'Easy',
      format: 'fill_blank',
      theme: 'Technology',
      prompt: 'Fill in the blank to loop through each character in code = "AI":',
      code: 'code = "AI"\nfor ___ in code:\n    print(ch)',
      acceptedAnswers: ['ch'],
      expectedAnswer: 'ch',
      explanation: 'Naming the loop variable "ch" matches print(ch) inside the loop body.',
      wrongReasons: ['The variable name in the for header must match what you pass to print(...).'],
      misconception: 'string_spaces',
      hint: 'Look at what variable print(...) uses on line 3.'
    },
    // --- nested_loops ---
    {
      id: 'sq_nloop_1',
      conceptId: 'nested_loops',
      subtopic: 'Iteration Multiplication',
      difficulty: 'Intermediate',
      format: 'mcq',
      theme: 'Games',
      prompt: 'How many total coordinates print when outer range(3) contains inner range(4)?',
      code: 'for r in range(3):\n    for c in range(4):\n        print(r, c)',
      options: ['7', '12', '4'],
      correctIndex: 1,
      expectedAnswer: '12',
      explanation: 'For each of the 3 outer steps, the inner loop runs 4 times: 3 × 4 = 12 total prints.',
      wrongReasons: [
        'Nested loops multiply counts (3 × 4), they do not add (3 + 4).',
        'Correct! 3 outer rows × 4 inner columns = 12.',
        'The inner loop runs 4 times per outer step, so 3 times total = 12.'
      ],
      misconception: 'nested_loop_count',
      hint: 'Multiply outer count by inner count.'
    },
    // --- loop_control ---
    {
      id: 'sq_ctrl_1',
      conceptId: 'loop_control',
      subtopic: 'break vs continue',
      difficulty: 'Easy',
      format: 'real_world',
      theme: 'Shopping',
      prompt: 'You want to skip negative prices (-2) in a cart scan while STILL printing valid prices after it. Which keyword fills the blank?',
      code: 'for p in [10, -2, 25]:\n    if p < 0:\n        ___\n    print(p)',
      options: ['continue', 'break', 'pass'],
      correctIndex: 0,
      expectedAnswer: 'continue',
      explanation: '"continue" skips printing -2 while keeping the loop running so 25 still prints.',
      wrongReasons: [
        'Correct! continue skips only this bad item.',
        'break would stop the whole loop at -2 and never print 25!',
        'pass does nothing, so -2 would still get printed.'
      ],
      misconception: 'break_vs_continue',
      hint: 'Should the loop STOP completely or SKIP one item?'
    },
    {
      id: 'sq_ctrl_2',
      conceptId: 'loop_control',
      subtopic: 'Debug Control Flow',
      difficulty: 'Advanced',
      format: 'debug_code',
      theme: 'Games',
      prompt: 'Change break/continue so this loop skips "Trap" and prints BOTH "Coin" and "Gem":',
      starterCode: 'for item in ["Coin", "Trap", "Gem"]:\n    if item == "Trap":\n        break\n    print(item)',
      expectedOutput: 'Coin\nGem',
      explanation: 'Replacing break with continue skips "Trap" without stopping before "Gem".',
      wrongReasons: ['Using break stops at "Trap" before reaching "Gem". Use continue instead.'],
      misconception: 'break_vs_continue',
      hint: 'Replace break with the keyword that skips just one iteration.'
    },
    {
      id: 'sq_ctrl_3',
      conceptId: 'loop_control',
      subtopic: 'Control Flow Order',
      difficulty: 'Advanced',
      format: 'drag_drop',
      theme: 'Technology',
      prompt: 'Order these lines so the loop prints 1, skips 2, and prints 3:',
      blocks: ['for n in [1, 2, 3]:', '    if n == 2:', '        continue', '    print(n)'],
      expectedAnswer: 'for n in [1, 2, 3]: |     if n == 2: |         continue |     print(n)',
      explanation: 'Checking if n == 2: continue BEFORE print(n) skips printing 2 while allowing 1 and 3 to print.',
      wrongReasons: ['If print(n) comes BEFORE continue, 2 gets printed before continue triggers!'],
      misconception: 'break_vs_continue',
      hint: 'Put the continue guard BEFORE print(n).'
    },
    {
      id: 'sq_ctrl_4',
      conceptId: 'loop_control',
      subtopic: 'pass vs continue',
      difficulty: 'Expert',
      format: 'predict_output',
      theme: 'Sports',
      prompt: 'Trace carefully! What does this snippet output?',
      code: 'for n in [1, 2, 3]:\n    if n == 2:\n        pass\n    print(n)',
      options: ['1, 2, 3', '1, 3', '1'],
      correctIndex: 0,
      expectedAnswer: '1, 2, 3',
      explanation: 'pass does nothing at all, so execution continues straight to print(n), printing 1, 2, and 3.',
      wrongReasons: [
        'Correct! pass is a no-op, not a skip.',
        '1, 3 would happen with continue, not pass.',
        '1 alone would happen with break.'
      ],
      misconception: 'pass_skips',
      hint: 'Does pass skip print(n) below it?'
    }
  ];

  const DIAGNOSTIC_QUESTIONS = [
    {
      id: 'diag_1',
      conceptId: 'booleans',
      difficulty: 'Beginner',
      prompt: 'What does print(12 > 20) output in Python?',
      code: 'print(12 > 20)',
      options: ['True', 'False', '12'],
      correctIndex: 1,
      misconception: 'bool_quotes',
      explanation: '12 is smaller than 20, so the comparison evaluates to Boolean False.'
    },
    {
      id: 'diag_2',
      conceptId: 'comparisons',
      difficulty: 'Beginner',
      prompt: 'Which operator tests if two values are equal inside an if condition?',
      code: 'if points ___ 100:\n    print("Win")',
      options: ['=', '==', '!='],
      correctIndex: 1,
      misconception: 'assign_vs_eq',
      explanation: '== compares values for equality; single = assigns a variable.'
    },
    {
      id: 'diag_3',
      conceptId: 'if_else',
      difficulty: 'Beginner',
      prompt: 'What prints when score = 40?',
      code: 'score = 40\nif score >= 50:\n    print("Pass")\nelse:\n    print("Review")',
      options: ['Pass', 'Review', 'Nothing'],
      correctIndex: 1,
      misconception: 'else_condition',
      explanation: '40 >= 50 is False, so the else block prints "Review".'
    },
    {
      id: 'diag_4',
      conceptId: 'elif',
      difficulty: 'Easy',
      prompt: 'What does this if-elif-else ladder print for temp = 25?',
      code: 'temp = 25\nif temp >= 30:\n    print("Hot")\nelif temp >= 20:\n    print("Warm")\nelse:\n    print("Cold")',
      options: ['Hot', 'Warm', 'Cold'],
      correctIndex: 1,
      misconception: 'elif_order',
      explanation: '25 >= 30 is False, then 25 >= 20 is True, printing "Warm" and stopping.'
    },
    {
      id: 'diag_5',
      conceptId: 'logical_ops',
      difficulty: 'Intermediate',
      prompt: 'When has_key = False and is_admin = True, what prints?',
      code: 'if has_key and is_admin:\n    print("Open")\nelse:\n    print("Locked")',
      options: ['Open', 'Locked', 'Error'],
      correctIndex: 1,
      misconception: 'and_vs_or',
      explanation: '"and" requires BOTH sides to be True. False and True evaluates to False ("Locked").'
    },
    {
      id: 'diag_6',
      conceptId: 'nested_if',
      difficulty: 'Intermediate',
      prompt: 'What prints when member = False and age = 25?',
      code: 'if member:\n    if age >= 18:\n        print("VIP")\nelse:\n    print("Guest")',
      options: ['VIP', 'Guest', 'Nothing'],
      correctIndex: 1,
      misconception: 'outer_false_skipped',
      explanation: 'Because the outer condition member is False, Python jumps to the outer else and prints "Guest".'
    },
    {
      id: 'diag_7',
      conceptId: 'for_loops',
      difficulty: 'Easy',
      prompt: 'Which sequence does range(2, 6) produce?',
      code: 'for x in range(2, 6):\n    print(x)',
      options: ['2, 3, 4, 5', '2, 3, 4, 5, 6', '0, 1, 2, 3, 4, 5'],
      correctIndex: 0,
      misconception: 'range_stop_exclusive',
      explanation: 'range(2, 6) starts at 2 and stops before 6: 2, 3, 4, 5.'
    },
    {
      id: 'diag_8',
      conceptId: 'loop_control',
      difficulty: 'Intermediate',
      prompt: 'What prints when skipping 2 with continue?',
      code: 'for n in [1, 2, 3]:\n    if n == 2:\n        continue\n    print(n)',
      options: ['1, 3', '1', '1, 2, 3'],
      correctIndex: 0,
      misconception: 'break_vs_continue',
      explanation: 'continue skips only iteration 2, so 1 and 3 are printed.'
    }
  ];

  function getConceptById(conceptId) {
    return CONCEPTS.find((c) => c.id === conceptId) || null;
  }

  function getConceptIdForLesson(lessonId) {
    for (const c of CONCEPTS) {
      if (c.lessonIds.includes(lessonId)) return c.id;
    }
    if (String(lessonId || '').startsWith('m8_')) return 'if_else';
    if (String(lessonId || '').startsWith('m9_')) return 'for_loops';
    return 'loop_control';
  }

  function getConceptIdForChallenge(challengeId) {
    return CHALLENGE_CONCEPT_MAP[challengeId] || 'if_else';
  }

  function classifyMastery(score, config = MASTERY_CONFIG) {
    if (score === null || score === undefined || Number.isNaN(Number(score))) {
      return {
        tier: 'unassessed',
        label: 'Not Assessed',
        shortLabel: 'New',
        colorToken: '#94A3B8',
        dotSymbol: '⚪'
      };
    }
    const cfg = (config && config.thresholds) || MASTERY_CONFIG.thresholds;
    const s = Math.max(0, Math.min(100, Math.round(Number(score))));
    if (s >= cfg.masteredMin) {
      return {
        tier: 'mastered',
        label: 'Mastered',
        shortLabel: 'Mastered',
        colorToken: '#22C55E',
        dotSymbol: '🟢'
      };
    }
    if (s >= cfg.learningMin) {
      return {
        tier: 'learning',
        label: 'Learning',
        shortLabel: 'Learning',
        colorToken: '#EAB308',
        dotSymbol: '🟡'
      };
    }
    if (s >= cfg.needsPracticeMin) {
      return {
        tier: 'needs_practice',
        label: 'Needs Practice',
        shortLabel: 'Practice',
        colorToken: '#F97316',
        dotSymbol: '🟠'
      };
    }
    return {
      tier: 'weak',
      label: 'Weak Area',
      shortLabel: 'Weak Area',
      colorToken: '#EF4444',
      dotSymbol: '🔴'
    };
  }

  function ensureAdaptiveState(state) {
    const base = state && typeof state === 'object' ? state : {};
    return {
      ...base,
      telemetry: Array.isArray(base.telemetry) ? base.telemetry : [],
      wrongAnswersHistory: Array.isArray(base.wrongAnswersHistory) ? base.wrongAnswersHistory : [],
      seenQuestionIds: Array.isArray(base.seenQuestionIds) ? base.seenQuestionIds : [],
      adaptiveDifficulty: DIFFICULTY_LEVELS.includes(base.adaptiveDifficulty)
        ? base.adaptiveDifficulty
        : base.experienceLevel === 'refresher'
          ? 'Intermediate'
          : base.experienceLevel === 'basics'
            ? 'Easy'
            : 'Beginner',
      conceptRevision: base.conceptRevision && typeof base.conceptRevision === 'object' ? base.conceptRevision : {},
      conceptSnapshots: base.conceptSnapshots && typeof base.conceptSnapshots === 'object' ? base.conceptSnapshots : {},
      diagnosticCompleted: Boolean(base.diagnosticCompleted),
      coachHistory: Array.isArray(base.coachHistory) ? base.coachHistory : []
    };
  }

  function scoreSingleEvent(evt, repeatedMisconceptionCount, config) {
    const cfg = {
      weights: { ...MASTERY_CONFIG.weights, ...((config && config.weights) || {}) },
      difficultyMultipliers: {
        ...MASTERY_CONFIG.difficultyMultipliers,
        ...((config && config.difficultyMultipliers) || {})
      }
    };
    const w = cfg.weights;
    const isCorrect = Boolean(evt.isCorrect);
    const diffMult = cfg.difficultyMultipliers[evt.difficulty || 'Easy'] || 1.0;

    let base = isCorrect ? 94 * diffMult : 24;
    if (!isCorrect && repeatedMisconceptionCount > 1) {
      base -= Math.min(20, (repeatedMisconceptionCount - 1) * w.repeatedErrorPenalty);
    }

    const extraAttempts = Math.max(0, (Number(evt.attemptsUsed) || 1) - 1);
    base -= extraAttempts * w.attemptPenalty;

    const hintsUsed = Math.max(0, Number(evt.hintsUsed) || 0);
    base -= hintsUsed * w.hintPenalty;

    const timeMs = Number(evt.timeSpentMs) || 0;
    if (isCorrect && timeMs > 0) {
      if (timeMs <= w.fastThresholdMs) base += w.fastBonus;
      else if (timeMs >= w.slowThresholdMs) base -= w.slowPenalty;
    }

    if (evt.isRevision && isCorrect) {
      base += 4;
    }

    return Math.max(5, Math.min(100, base));
  }

  function analyzeConceptMastery(conceptId, events, config = MASTERY_CONFIG) {
    const concept = getConceptById(conceptId);
    const w = { ...MASTERY_CONFIG.weights, ...((config && config.weights) || {}) };
    const conceptEvents = (Array.isArray(events) ? events : []).filter(
      (e) => e && e.conceptId === conceptId && !e.skipped
    );
    const skippedCount = (Array.isArray(events) ? events : []).filter(
      (e) => e && e.conceptId === conceptId && e.skipped
    ).length;

    if (conceptEvents.length === 0) {
      return {
        conceptId,
        title: concept ? concept.title : conceptId,
        shortTitle: concept ? concept.shortTitle : conceptId,
        moduleId: concept ? concept.moduleId : 'mod08',
        masteryScore: null,
        classification: classifyMastery(null, config),
        attempts: 0,
        correctCount: 0,
        incorrectCount: 0,
        accuracy: null,
        avgTimeMs: 0,
        hintRate: 0,
        skippedCount,
        repeatedErrors: 0,
        topMisconception: null,
        misconceptionCounts: {},
        recentTrend: 0,
        consistencyScore: 0,
        insufficientData: true,
        lastPracticedAt: null
      };
    }

    // Sort oldest -> newest
    const sorted = [...conceptEvents].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    const misconceptionCounts = {};
    let weightedSum = 0;
    let weightTotal = 0;
    let correctCount = 0;
    let hintsTotal = 0;
    let timeTotal = 0;
    let timeSamples = 0;

    sorted.forEach((evt, idx) => {
      const ageFromLatest = sorted.length - 1 - idx;
      const weight = Math.pow(w.recencyDecay, ageFromLatest);
      if (evt.isCorrect) {
        correctCount += 1;
      } else if (evt.misconception) {
        misconceptionCounts[evt.misconception] = (misconceptionCounts[evt.misconception] || 0) + 1;
      }
      hintsTotal += Math.max(0, Number(evt.hintsUsed) || 0);
      if (Number(evt.timeSpentMs) > 0) {
        timeTotal += Number(evt.timeSpentMs);
        timeSamples += 1;
      }
      const repCount = evt.misconception ? misconceptionCounts[evt.misconception] || 0 : 0;
      const evtScore = scoreSingleEvent(evt, repCount, config);
      weightedSum += evtScore * weight;
      weightTotal += weight;
    });

    // Consistency across last 3 attempts
    const tail = sorted.slice(-3);
    const tailCorrect = tail.filter((e) => e.isCorrect).length;
    const consistencyBonus =
      tail.length >= 3 && tailCorrect === 3
        ? w.consistencyBonusMax
        : tail.length >= 2 && tailCorrect === tail.length
          ? Math.round(w.consistencyBonusMax * 0.5)
          : 0;

    let rawScore = weightTotal > 0 ? weightedSum / weightTotal : 0;
    rawScore += consistencyBonus;

    // Gentle confidence damping when only 1 event exists so single lucky guess isn't 100% locked
    if (sorted.length === 1 && rawScore > 82) {
      rawScore = 82;
    }

    const masteryScore = Math.max(0, Math.min(100, Math.round(rawScore)));
    const repeatedErrors = Object.values(misconceptionCounts).filter((n) => n >= 2).length;
    const topMisconceptionEntry = Object.entries(misconceptionCounts).sort((a, b) => b[1] - a[1])[0] || null;
    const topMisconception = topMisconceptionEntry ? topMisconceptionEntry[0] : null;

    // Trend comparing earlier half vs latest half
    let recentTrend = 0;
    if (sorted.length >= 4) {
      const mid = Math.floor(sorted.length / 2);
      const earlyAcc = sorted.slice(0, mid).filter((e) => e.isCorrect).length / mid;
      const lateAcc = sorted.slice(mid).filter((e) => e.isCorrect).length / (sorted.length - mid);
      recentTrend = Math.round((lateAcc - earlyAcc) * 100);
    }

    return {
      conceptId,
      title: concept ? concept.title : conceptId,
      shortTitle: concept ? concept.shortTitle : conceptId,
      moduleId: concept ? concept.moduleId : 'mod08',
      masteryScore,
      classification: classifyMastery(masteryScore, config),
      attempts: sorted.length,
      correctCount,
      incorrectCount: sorted.length - correctCount,
      accuracy: Math.round((correctCount / sorted.length) * 100),
      avgTimeMs: timeSamples > 0 ? Math.round(timeTotal / timeSamples) : 0,
      hintRate: Number((hintsTotal / sorted.length).toFixed(2)),
      skippedCount,
      repeatedErrors,
      topMisconception,
      misconceptionCounts,
      recentTrend,
      consistencyScore: tail.length ? Math.round((tailCorrect / tail.length) * 100) : 0,
      insufficientData: sorted.length < (config.minAttemptsForInsight || 2),
      lastPracticedAt: sorted[sorted.length - 1].timestamp || null
    };
  }

  function computeConceptRevisionSchedule(conceptAnalysis, prevRevisionRecord = null, nowMs = Date.now(), config = MASTERY_CONFIG) {
    const score = conceptAnalysis.masteryScore;
    if (score === null) {
      return {
        conceptId: conceptAnalysis.conceptId,
        intervalDays: null,
        nextDueAt: null,
        dueLabel: 'Assess first',
        isDue: false,
        urgencyRank: 99
      };
    }

    const thresholds = (config && config.thresholds) || MASTERY_CONFIG.thresholds;
    const prevInterval = prevRevisionRecord && Number.isFinite(Number(prevRevisionRecord.intervalDays))
      ? Number(prevRevisionRecord.intervalDays)
      : null;
    const mistakePenaltyDays = Math.min(3, conceptAnalysis.repeatedErrors || 0);
    const concept = getConceptById(conceptAnalysis.conceptId);
    const difficultyShift = concept && concept.baseDifficulty >= 4 ? -1 : 0;

    let intervalDays = 1;
    if (score < thresholds.needsPracticeMin) {
      intervalDays = 0; // Today
    } else if (score < thresholds.learningMin) {
      intervalDays = 1; // Tomorrow
    } else if (score < thresholds.masteredMin) {
      intervalDays = Math.max(1, 3 + difficultyShift - Math.min(1, mistakePenaltyDays));
    } else {
      // Mastered: 7 -> 14+ days scaling up if prior revision succeeded
      const baseMastered = score >= 93 ? 14 : 7;
      intervalDays = prevInterval && prevInterval >= 7
        ? Math.min(30, Math.round(prevInterval * 1.6))
        : Math.max(5, baseMastered + difficultyShift - mistakePenaltyDays);
    }

    const lastAt = conceptAnalysis.lastPracticedAt || nowMs;
    const nextDueAt = lastAt + intervalDays * FLASHCARD_DAY_MS;
    const daysRemaining = Math.ceil((nextDueAt - nowMs) / FLASHCARD_DAY_MS);
    const isDue = intervalDays === 0 || nextDueAt <= nowMs;

    let dueLabel = 'Today';
    if (!isDue) {
      if (daysRemaining <= 1) dueLabel = 'Tomorrow';
      else dueLabel = `In ${daysRemaining} days`;
    }

    return {
      conceptId: conceptAnalysis.conceptId,
      intervalDays,
      nextDueAt,
      dueLabel,
      isDue,
      urgencyRank: isDue ? 0 : Math.max(1, daysRemaining)
    };
  }

  function adjustAdaptiveDifficulty(currentDifficulty, recentEvents) {
    const idx = Math.max(0, DIFFICULTY_LEVELS.indexOf(currentDifficulty || 'Beginner'));
    const valid = (Array.isArray(recentEvents) ? recentEvents : []).filter((e) => !e.skipped);
    if (valid.length < 2) return DIFFICULTY_LEVELS[idx];

    const lastThree = valid.slice(-3);
    const correctInLast3 = lastThree.filter((e) => e.isCorrect).length;
    const lastTwo = valid.slice(-2);
    const wrongInLast2 = lastTwo.filter((e) => !e.isCorrect).length;
    const avgTime =
      lastThree.reduce((acc, e) => acc + (Number(e.timeSpentMs) || 12000), 0) / lastThree.length;

    if (wrongInLast2 >= 2 && idx > 0) {
      return DIFFICULTY_LEVELS[idx - 1];
    }
    if (lastThree.length >= 3 && correctInLast3 === 3 && avgTime <= 18000 && idx < DIFFICULTY_LEVELS.length - 1) {
      return DIFFICULTY_LEVELS[idx + 1];
    }
    return DIFFICULTY_LEVELS[idx];
  }

  function analyzeStudentProfile(state, config = MASTERY_CONFIG, nowMs = Date.now()) {
    const safeState = ensureAdaptiveState(state);
    const telemetry = safeState.telemetry;
    const conceptAnalyses = CONCEPTS.map((c) => {
      const analysis = analyzeConceptMastery(c.id, telemetry, config);
      const rev = computeConceptRevisionSchedule(analysis, safeState.conceptRevision[c.id], nowMs, config);
      const snap = safeState.conceptSnapshots[c.id] || null;
      return {
        ...analysis,
        importance: c.importance,
        prerequisites: [...c.prerequisites],
        baseDifficulty: c.baseDifficulty,
        revision: rev,
        firstScore: snap && Number.isFinite(snap.firstScore) ? snap.firstScore : analysis.masteryScore,
        scoreDelta:
          snap && Number.isFinite(snap.firstScore) && analysis.masteryScore !== null
            ? analysis.masteryScore - snap.firstScore
            : 0
      };
    });

    const assessed = conceptAnalyses.filter((c) => c.masteryScore !== null);
    const overallMastery = assessed.length
      ? Math.round(
          assessed.reduce((sum, c) => sum + c.masteryScore * c.importance, 0) /
            assessed.reduce((sum, c) => sum + c.importance, 0)
        )
      : null;

    const strengths = assessed
      .filter((c) => c.classification.tier === 'mastered' || (c.classification.tier === 'learning' && c.masteryScore >= 75))
      .sort((a, b) => b.masteryScore - a.masteryScore);

    const weakAreas = assessed
      .filter((c) => c.classification.tier === 'weak' || c.classification.tier === 'needs_practice')
      .sort((a, b) => a.masteryScore - b.masteryScore);

    const learning = assessed
      .filter((c) => c.classification.tier === 'learning')
      .sort((a, b) => a.masteryScore - b.masteryScore);

    const unassessed = conceptAnalyses.filter((c) => c.masteryScore === null);

    // Top misconceptions across all telemetry
    const miscCounter = {};
    telemetry.forEach((evt) => {
      if (!evt.isCorrect && evt.misconception) {
        if (!miscCounter[evt.misconception]) {
          miscCounter[evt.misconception] = {
            id: evt.misconception,
            count: 0,
            conceptId: evt.conceptId
          };
        }
        miscCounter[evt.misconception].count += 1;
      }
    });
    const topMisconceptions = Object.values(miscCounter)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4)
      .map((item) => {
        const c = getConceptById(item.conceptId);
        return {
          ...item,
          conceptTitle: c ? c.title : item.conceptId,
          description: (c && c.misconceptions && c.misconceptions[item.id]) || item.id.replace(/_/g, ' ')
        };
      });

    // Difficulty profile from real events
    const difficultyProfile = DIFFICULTY_LEVELS.map((tier) => {
      const items = telemetry.filter((e) => (e.difficulty || 'Easy') === tier && !e.skipped);
      const correct = items.filter((e) => e.isCorrect).length;
      return {
        tier,
        attempts: items.length,
        accuracy: items.length ? Math.round((correct / items.length) * 100) : null
      };
    });

    // Real daily consistency series (up to last 7 active days)
    const byDate = {};
    telemetry.forEach((e) => {
      const d = new Date(e.timestamp || nowMs).toISOString().slice(0, 10);
      if (!byDate[d]) byDate[d] = { date: d, total: 0, correct: 0 };
      byDate[d].total += 1;
      if (e.isCorrect) byDate[d].correct += 1;
    });
    const consistencySeries = Object.values(byDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7)
      .map((day) => ({
        ...day,
        accuracy: day.total ? Math.round((day.correct / day.total) * 100) : 0
      }));

    // Pacing advice based on real time & accuracy
    const recentValid = telemetry.filter((e) => !e.skipped).slice(-5);
    let pacingAdvice = null;
    if (recentValid.length >= 3) {
      const recAcc = recentValid.filter((e) => e.isCorrect).length / recentValid.length;
      const avgMs = recentValid.reduce((s, e) => s + (Number(e.timeSpentMs) || 12000), 0) / recentValid.length;
      if (recAcc >= 0.8 && avgMs <= config.weights.fastThresholdMs) {
        pacingAdvice = {
          mode: 'challenge',
          title: 'Ready for a Challenge Problem',
          message: 'Your recent answers are both fast and accurate. Try an Advanced or Expert problem next!'
        };
      } else if (recAcc >= 0.8 && avgMs >= config.weights.slowThresholdMs) {
        pacingAdvice = {
          mode: 'confidence',
          title: 'Confidence-Building Fluency',
          message: 'Your accuracy is high while taking thoughtful time. Quick speed drills will lock in fluency.'
        };
      } else if (recAcc < 0.6) {
        pacingAdvice = {
          mode: 'scaffold',
          title: 'Step-by-Step Guided Support',
          message: 'Try switching explanations to Real-Life Analogy or Visual Flowchart before the next practice set.'
        };
      }
    }

    // Dynamic natural-language personalized insights (never hardcoded fake scores)
    const naturalInsights = [];
    const improvedConcept = [...assessed]
      .filter((c) => c.scoreDelta >= 12)
      .sort((a, b) => b.scoreDelta - a.scoreDelta)[0];
    if (improvedConcept) {
      naturalInsights.push(
        `You improved in ${improvedConcept.title} from ${improvedConcept.firstScore}% to ${improvedConcept.masteryScore}%!`
      );
    }
    if (weakAreas.length > 0) {
      const w = weakAreas[0];
      naturalInsights.push(
        `${w.title} is currently your lowest area at ${w.masteryScore}% — a 3-question adaptive drill will boost it fast.`
      );
    }
    if (topMisconceptions.length > 0) {
      const m = topMisconceptions[0];
      naturalInsights.push(
        `Recurring pattern detected in ${m.conceptTitle}: ${m.description} (${m.count}x observed).`
      );
    }
    if (strengths.length > 0 && weakAreas.length === 0) {
      naturalInsights.push(
        `Strong command of ${strengths[0].title} (${strengths[0].masteryScore}%). Keep stretching with harder challenges!`
      );
    }
    const avgHints =
      telemetry.length > 0
        ? telemetry.reduce((s, e) => s + (Number(e.hintsUsed) || 0), 0) / telemetry.length
        : 0;
    if (telemetry.length >= 4 && avgHints >= 0.45) {
      naturalInsights.push(
        'You relied on hints frequently on recent steps—try predicting output aloud before revealing a hint.'
      );
    }

    const hasEnoughData = telemetry.length >= (config.minTotalEventsForDashboard || 3) && assessed.length >= 2;

    return {
      hasEnoughData,
      totalEvents: telemetry.length,
      overallMastery,
      overallClassification: classifyMastery(overallMastery, config),
      adaptiveDifficulty: safeState.adaptiveDifficulty,
      concepts: conceptAnalyses,
      strengths,
      learning,
      weakAreas,
      unassessed,
      topMisconceptions,
      difficultyProfile,
      consistencySeries,
      pacingAdvice,
      naturalInsights
    };
  }

  function generatePersonalizedPath(state, config = MASTERY_CONFIG, nowMs = Date.now()) {
    const profile = analyzeStudentProfile(state, config, nowMs);
    const byId = new Map(profile.concepts.map((c) => [c.conceptId, c]));
    const thresholds = (config && config.thresholds) || MASTERY_CONFIG.thresholds;

    const pathItems = profile.concepts.map((c) => {
      const unmetPrereqs = c.prerequisites.filter((pid) => {
        const p = byId.get(pid);
        if (!p) return false;
        if (p.masteryScore === null) return c.baseDifficulty >= 3;
        return p.masteryScore < thresholds.needsPracticeMin;
      });

      const prereqTitles = unmetPrereqs.map((pid) => (byId.get(pid) ? byId.get(pid).title : pid));
      const tier = c.classification.tier;

      let status = 'ready';
      let statusLabel = 'Ready Next';
      let badgeSymbol = '▶';
      let priorityScore = 50;
      let reason = 'Core curriculum milestone ready to practice.';

      if (unmetPrereqs.length > 0 && c.masteryScore === null) {
        status = 'locked';
        statusLabel = 'Unlock after mastery';
        badgeSymbol = '🔒';
        priorityScore = 5;
        reason = `Strengthen ${prereqTitles.join(' & ')} (${thresholds.needsPracticeMin}%+) first.`;
      } else if (tier === 'weak') {
        status = 'weak_area';
        statusLabel = 'Weak area';
        badgeSymbol = '🔴';
        priorityScore = 100 + (40 - c.masteryScore) + c.importance * 3;
        reason = c.topMisconception
          ? `Weakness detected (${c.masteryScore}%). Targeted fix for ${c.topMisconception.replace(/_/g, ' ')}.`
          : `Priority boost needed (${c.masteryScore}% mastery).`;
      } else if (tier === 'needs_practice') {
        status = 'needs_improvement';
        statusLabel = 'Needs improvement';
        badgeSymbol = '🟠';
        priorityScore = 82 + (60 - c.masteryScore) + c.importance * 2;
        reason = `Close to target (${c.masteryScore}%). Short guided practice recommended.`;
      } else if (c.revision.isDue && c.masteryScore !== null) {
        status = 'revision_recommended';
        statusLabel = 'Revision recommended';
        badgeSymbol = '🟡';
        priorityScore = 70 + c.importance * 2;
        reason = `Scheduled revision due (${c.revision.dueLabel}) to retain ${c.masteryScore}% mastery.`;
      } else if (tier === 'mastered') {
        status = 'mastered';
        statusLabel = 'Mastered';
        badgeSymbol = '✅';
        priorityScore = 20;
        reason = `Mastered at ${c.masteryScore}% · Next review ${c.revision.dueLabel}.`;
      } else if (tier === 'learning') {
        status = 'revision_recommended';
        statusLabel = 'In progress';
        badgeSymbol = '🟡';
        priorityScore = 62 + c.importance;
        reason = `Currently at ${c.masteryScore}% — push to ${thresholds.masteredMin}%+ for mastery.`;
      } else {
        status = 'ready';
        statusLabel = 'Up next';
        badgeSymbol = '▶';
        priorityScore = 54 + c.importance * 2 - c.baseDifficulty;
        reason = 'Not assessed yet — start guided intro or quick check.';
      }

      const conceptMeta = getConceptById(c.conceptId);
      return {
        conceptId: c.conceptId,
        title: c.title,
        shortTitle: c.shortTitle,
        moduleId: c.moduleId,
        masteryScore: c.masteryScore,
        status,
        statusLabel,
        badgeSymbol,
        priorityScore,
        reason,
        unmetPrereqs: prereqTitles,
        primaryLessonId: conceptMeta && conceptMeta.lessonIds[0] ? conceptMeta.lessonIds[0] : 'm8_l1',
        importance: c.importance,
        baseDifficulty: c.baseDifficulty
      };
    });

    // Sort dynamically: active weak/needs/revision items first, then ready, then mastered, then locked
    const bucketOrder = {
      weak_area: 1,
      needs_improvement: 2,
      revision_recommended: 3,
      ready: 4,
      mastered: 5,
      locked: 6
    };

    pathItems.sort((a, b) => {
      const ba = bucketOrder[a.status] || 5;
      const bb = bucketOrder[b.status] || 5;
      if (ba !== bb) return ba - bb;
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      return a.baseDifficulty - b.baseDifficulty;
    });

    return pathItems;
  }

  function recordLearningAttempt(state, event, config = MASTERY_CONFIG, nowMs = Date.now()) {
    const safeState = ensureAdaptiveState(state);
    const conceptId = event.conceptId || (event.lessonId ? getConceptIdForLesson(event.lessonId) : 'if_else');
    const prevAnalysis = analyzeConceptMastery(conceptId, safeState.telemetry, config);

    const record = {
      id: event.id || `evt_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
      conceptId,
      subtopic: event.subtopic || (getConceptById(conceptId)?.title || conceptId),
      itemId: event.itemId || null,
      source: event.source || 'practice',
      isCorrect: Boolean(event.isCorrect),
      attemptsUsed: Math.max(1, Number(event.attemptsUsed) || 1),
      timeSpentMs: Math.max(500, Math.round(Number(event.timeSpentMs) || 8000)),
      hintsUsed: Math.max(0, Number(event.hintsUsed) || 0),
      difficulty: DIFFICULTY_LEVELS.includes(event.difficulty) ? event.difficulty : safeState.adaptiveDifficulty,
      confidence:
        Number.isFinite(Number(event.confidence)) && Number(event.confidence) >= 1 && Number(event.confidence) <= 5
          ? Math.round(Number(event.confidence))
          : null,
      skipped: Boolean(event.skipped),
      isRevision: Boolean(event.isRevision),
      misconception: !event.isCorrect && event.misconception ? String(event.misconception) : null,
      userAnswer: event.userAnswer != null ? String(event.userAnswer) : '',
      expectedAnswer: event.expectedAnswer != null ? String(event.expectedAnswer) : '',
      timestamp: event.timestamp || nowMs
    };

    const nextTelemetry = [...safeState.telemetry, record].slice(-300);
    const nextAnalysis = analyzeConceptMastery(conceptId, nextTelemetry, config);
    const nextDifficulty = adjustAdaptiveDifficulty(safeState.adaptiveDifficulty, nextTelemetry);

    const nextSnapshots = { ...safeState.conceptSnapshots };
    if (!nextSnapshots[conceptId] && nextAnalysis.masteryScore !== null) {
      nextSnapshots[conceptId] = {
        firstScore: nextAnalysis.masteryScore,
        currentScore: nextAnalysis.masteryScore
      };
    } else if (nextSnapshots[conceptId] && nextAnalysis.masteryScore !== null) {
      nextSnapshots[conceptId] = {
        ...nextSnapshots[conceptId],
        currentScore: nextAnalysis.masteryScore
      };
    }

    const revSchedule = computeConceptRevisionSchedule(
      nextAnalysis,
      safeState.conceptRevision[conceptId],
      nowMs,
      config
    );
    const nextRevisionMap = {
      ...safeState.conceptRevision,
      [conceptId]: revSchedule
    };

    let nextWrongHistory = [...safeState.wrongAnswersHistory];
    if (!record.isCorrect && !record.skipped) {
      nextWrongHistory.unshift({
        conceptId,
        conceptTitle: getConceptById(conceptId)?.title || conceptId,
        prompt: event.prompt || record.subtopic,
        userAnswer: record.userAnswer,
        expectedAnswer: record.expectedAnswer,
        misconception: record.misconception || '',
        timestamp: record.timestamp
      });
      nextWrongHistory = nextWrongHistory.slice(0, 30);
    }

    const nextSeen =
      event.itemId && !safeState.seenQuestionIds.includes(event.itemId)
        ? [...safeState.seenQuestionIds, event.itemId].slice(-120)
        : safeState.seenQuestionIds;

    const crossedMastered =
      (prevAnalysis.masteryScore === null || prevAnalysis.masteryScore < config.thresholds.masteredMin) &&
      nextAnalysis.masteryScore !== null &&
      nextAnalysis.masteryScore >= config.thresholds.masteredMin;

    const nextState = {
      ...safeState,
      telemetry: nextTelemetry,
      wrongAnswersHistory: nextWrongHistory,
      seenQuestionIds: nextSeen,
      adaptiveDifficulty: nextDifficulty,
      conceptRevision: nextRevisionMap,
      conceptSnapshots: nextSnapshots
    };

    return {
      state: nextState,
      record,
      prevAnalysis,
      nextAnalysis,
      crossedMastered,
      difficultyChanged: nextDifficulty !== safeState.adaptiveDifficulty
    };
  }

  function resetAdaptiveAnalytics(state) {
    const base = state && typeof state === 'object' ? state : createDefaultState();
    return {
      ...base,
      telemetry: [],
      wrongAnswersHistory: [],
      seenQuestionIds: [],
      adaptiveDifficulty:
        base.experienceLevel === 'refresher'
          ? 'Intermediate'
          : base.experienceLevel === 'basics'
            ? 'Easy'
            : 'Beginner',
      conceptRevision: {},
      conceptSnapshots: {},
      diagnosticCompleted: false,
      coachHistory: []
    };
  }

  function generateSmartPracticeSet(state, options = {}) {
    const safeState = ensureAdaptiveState(state);
    const targetConceptId = options.conceptId || null;
    const targetDifficulty = options.difficulty || null;
    const targetFormat = options.format || null;
    const count = Math.max(1, Math.min(10, Number(options.count) || 4));
    const seenSet = new Set(safeState.seenQuestionIds || []);

    const profile = analyzeStudentProfile(safeState);
    const weakConceptIds = profile.weakAreas.map((w) => w.conceptId);

    let candidates = [...SMART_QUESTION_BANK];
    if (targetConceptId && targetConceptId !== 'weakest_auto') {
      const byConcept = candidates.filter((q) => q.conceptId === targetConceptId);
      if (byConcept.length) candidates = byConcept;
    } else if (weakConceptIds.length) {
      const prioritized = candidates.filter((q) => weakConceptIds.includes(q.conceptId));
      if (prioritized.length >= 2) {
        const rest = candidates.filter((q) => !weakConceptIds.includes(q.conceptId));
        candidates = [...prioritized, ...rest];
      }
    }

    if (targetFormat && targetFormat !== 'all') {
      const byFmt = candidates.filter((q) => q.format === targetFormat);
      if (byFmt.length) candidates = byFmt;
    }

    if (targetDifficulty && targetDifficulty !== 'auto') {
      const byDiff = candidates.filter((q) => q.difficulty === targetDifficulty);
      if (byDiff.length) candidates = byDiff;
    }

    // Prefer unseen questions first so identical items are not repeatedly shown
    const unseen = candidates.filter((q) => !seenSet.has(q.id));
    const pool = unseen.length >= count ? unseen : [...unseen, ...candidates.filter((q) => seenSet.has(q.id))];

    // Ensure format diversity when selecting multiple questions
    const picked = [];
    const usedFormats = new Set();
    for (const q of pool) {
      if (picked.length >= count) break;
      if (!usedFormats.has(q.format) || pool.length <= count) {
        picked.push(q);
        usedFormats.add(q.format);
      }
    }
    for (const q of pool) {
      if (picked.length >= count) break;
      if (!picked.some((p) => p.id === q.id)) picked.push(q);
    }

    return picked;
  }

  function evaluateSmartQuestionAnswer(question, submission) {
    if (!question) return { isCorrect: false, feedback: 'Invalid question.' };
    const fmt = question.format;

    if (fmt === 'mcq' || fmt === 'predict_output' || fmt === 'real_world') {
      const idx = Number(submission && submission.selectedIndex);
      const isCorrect = idx === question.correctIndex;
      const userAnswer =
        Array.isArray(question.options) && question.options[idx] !== undefined
          ? question.options[idx]
          : String(submission?.selectedIndex ?? '');
      return {
        isCorrect,
        userAnswer,
        expectedAnswer: question.expectedAnswer || (question.options && question.options[question.correctIndex]) || '',
        whyWrong:
          !isCorrect && Array.isArray(question.wrongReasons) && question.wrongReasons[idx]
            ? question.wrongReasons[idx]
            : ''
      };
    }

    if (fmt === 'fill_blank') {
      const raw = String((submission && submission.text) || '').trim();
      const accepted = Array.isArray(question.acceptedAnswers)
        ? question.acceptedAnswers
        : [question.expectedAnswer];
      const isCorrect = accepted.some((ans) => String(ans).trim() === raw);
      return {
        isCorrect,
        userAnswer: raw,
        expectedAnswer: question.expectedAnswer || accepted[0] || '',
        whyWrong: !isCorrect && Array.isArray(question.wrongReasons) ? question.wrongReasons[0] || '' : ''
      };
    }

    if (fmt === 'find_error') {
      const lineIdx = Number(submission && submission.lineIndex);
      const isCorrect = lineIdx === question.errorLineIndex;
      const userAnswer =
        Array.isArray(question.codeLines) && question.codeLines[lineIdx] !== undefined
          ? `Line ${lineIdx + 1}: ${question.codeLines[lineIdx]}`
          : '';
      return {
        isCorrect,
        userAnswer,
        expectedAnswer: question.expectedAnswer || `Line ${(question.errorLineIndex || 0) + 1}`,
        whyWrong:
          !isCorrect && Array.isArray(question.wrongReasons) && question.wrongReasons[lineIdx]
            ? question.wrongReasons[lineIdx]
            : ''
      };
    }

    if (fmt === 'drag_drop') {
      const ordered = Array.isArray(submission && submission.orderedBlocks) ? submission.orderedBlocks : [];
      const expected = Array.isArray(question.blocks) ? question.blocks : [];
      const isCorrect =
        ordered.length === expected.length && ordered.every((val, i) => String(val) === String(expected[i]));
      return {
        isCorrect,
        userAnswer: ordered.join(' | '),
        expectedAnswer: expected.join(' | '),
        whyWrong: !isCorrect && Array.isArray(question.wrongReasons) ? question.wrongReasons[0] || '' : ''
      };
    }

    if (fmt === 'debug_code' || fmt === 'write_code') {
      const code = String((submission && submission.code) || '');
      const exec = runPythonSnippet(code);
      const actualOut = exec.ok ? exec.output.join('\n').trim() : `Error: ${exec.error}`;
      const expectedOut = String(question.expectedOutput || '').trim();
      const patternsOk = Array.isArray(question.requiredPatterns)
        ? question.requiredPatterns.every((p) => code.includes(p))
        : true;
      const isCorrect = exec.ok && actualOut === expectedOut && patternsOk;
      let whyWrong = '';
      if (!isCorrect) {
        if (!exec.ok) whyWrong = `Syntax/runtime error: ${exec.error}`;
        else if (!patternsOk)
          whyWrong = `Output matched or ran, but make sure your code uses: ${question.requiredPatterns.join(', ')}.`;
        else whyWrong = `Your code printed "${actualOut || '(nothing)'}", expected "${expectedOut}".`;
      }
      return {
        isCorrect,
        userAnswer: actualOut || code.trim(),
        expectedAnswer: expectedOut,
        actualOutput: actualOut,
        whyWrong
      };
    }

    return { isCorrect: false, userAnswer: '', expectedAnswer: '', whyWrong: '' };
  }

  function getAdaptiveLessonBundle(conceptId, options = {}) {
    const concept = getConceptById(conceptId) || CONCEPTS[0];
    const theme = ADAPTIVE_THEMES.includes(options.theme) ? options.theme : 'Games';
    const approach = ['simple', 'analogy', 'visual', 'guided'].includes(options.approach) ? options.approach : 'simple';
    const exampleCode = (concept.themeExamples && concept.themeExamples[theme]) || concept.themeExamples.Games || '';
    const exec = runPythonSnippet(exampleCode);

    return {
      concept,
      theme,
      approach,
      approachText: concept.approaches[approach],
      allApproaches: concept.approaches,
      exampleCode,
      exampleOutput: exec.ok ? exec.output.join('\n') : '',
      guidedSteps: concept.approaches.guided || []
    };
  }

  function buildStudentCoachContext(state, selectedConceptId = null) {
    const safeState = ensureAdaptiveState(state);
    const profile = analyzeStudentProfile(safeState);
    const path = generatePersonalizedPath(safeState);
    const nextRec = path.find((p) => p.status !== 'mastered' && p.status !== 'locked') || path[0];
    const focus = selectedConceptId
      ? profile.concepts.find((c) => c.conceptId === selectedConceptId)
      : profile.weakAreas[0] || profile.concepts[0];

    return {
      userName: safeState.userName || 'Student',
      experienceLevel: safeState.experienceLevel || 'beginner',
      overallMastery: profile.overallMastery,
      adaptiveDifficulty: profile.adaptiveDifficulty,
      weakAreas: profile.weakAreas.map((w) => ({
        id: w.conceptId,
        title: w.title,
        masteryScore: w.masteryScore,
        topMisconception: w.topMisconception
      })),
      strengths: profile.strengths.map((s) => ({
        id: s.conceptId,
        title: s.title,
        masteryScore: s.masteryScore
      })),
      recentWrongAnswers: safeState.wrongAnswersHistory.slice(0, 4),
      recommendedNext: nextRec ? { title: nextRec.title, reason: nextRec.reason } : null,
      dueRevisions: profile.concepts
        .filter((c) => c.revision && c.revision.isDue && c.masteryScore !== null)
        .map((c) => ({
          title: c.title,
          masteryScore: c.masteryScore,
          dueLabel: c.revision.dueLabel
        })),
      selectedConcept: focus
        ? {
            title: focus.title,
            masteryScore: focus.masteryScore,
            tierLabel: focus.classification.label
          }
        : null
    };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => updateSoundToggleUI(document));
    }
  }

  return {
    STORAGE_KEY,
    PROGRESS_STORAGE_KEY,
    SOUND_STORAGE_KEY,
    SOUND_SPEAKER_PATH,
    SOUND_WAVES_PATH,
    SOUND_MUTE_PATH,
    MAX_HEARTS,
    LEVELS,
    AVATAR_PROFILES,
    EXPERIENCE_LEVELS,
    LIBRARY_STUDY_NOTES,
    MODULES,
    CHALLENGES,
    ACHIEVEMENTS,
    LEADERBOARD_PEERS,
    PLAYGROUND_PRESETS,
    MASTERY_CONFIG,
    DIFFICULTY_LEVELS,
    ADAPTIVE_THEMES,
    TEACHING_APPROACHES,
    CONCEPTS,
    SMART_QUESTION_BANK,
    DIAGNOSTIC_QUESTIONS,
    getAllLessonsFlat,
    getLessonById,
    getLessonIndexById,
    getLessonByIndex,
    todayIsoDate,
    createDefaultState,
    createFreshState,
    applyOnboardingProfile,
    getLibraryTopics,
    filterLibraryTopics,
    toggleTopicRead,
    FLASHCARD_RATINGS,
    computeNextFlashcardSchedule,
    generateFlashcardsFromTopics,
    getFlashcardSessionQueue,
    reviewFlashcard,
    resetFlashcardSchedule,
    calculateLevel,
    evaluateAchievements,
    awardXp,
    deductHeart,
    restoreHearts,
    isLessonUnlocked,
    getNextLessonId,
    getResumeLesson,
    getModuleProgress,
    completeLesson,
    solveChallenge,
    getOutputPredictionChallenges,
    getDailyChallengePool,
    evaluateChallengeTextAnswer,
    updateStreakOnVisit,
    isSoundEnabled,
    setSoundEnabled,
    getSoundIconPath,
    getSoundIconSvg,
    updateSoundToggleUI,
    updateSoundToggleIcons: updateSoundToggleUI,
    saveProgress,
    loadProgress,
    loadState,
    saveState,
    evaluateDecisionFlowchart,
    generateForLoopSteps,
    generateTrafficLightSteps,
    evaluateElifChain,
    generateNestedLoopSteps,
    runPythonSnippet,
    highlightPython,
    escapeHtml,
    getConceptById,
    getConceptIdForLesson,
    getConceptIdForChallenge,
    classifyMastery,
    ensureAdaptiveState,
    analyzeConceptMastery,
    computeConceptRevisionSchedule,
    adjustAdaptiveDifficulty,
    analyzeStudentProfile,
    generatePersonalizedPath,
    recordLearningAttempt,
    resetAdaptiveAnalytics,
    generateSmartPracticeSet,
    evaluateSmartQuestionAnswer,
    getAdaptiveLessonBundle,
    buildStudentCoachContext
  };
});
