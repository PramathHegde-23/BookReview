const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Book = require('./models/Book');
const Review = require('./models/Review');
const ReadingEntry = require('./models/ReadingEntry');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bookreview', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  seedDatabase();
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
});

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Book.deleteMany({});
    await Review.deleteMany({});
    await ReadingEntry.deleteMany({});

    console.log('Previous data cleared');

    // Create admin user
    const adminPassword = 'Admin123';
    const admin = new User({
      username: 'admin',
      email: 'admin@example.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      bio: 'Administrator of the Book Review Platform',
      avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff'
    });

    await admin.save();
    console.log('Admin user created');

    // Create multiple regular users
    const users = [];

    const userData = [
      {
        username: 'reader',
        email: 'reader@example.com',
        firstName: 'Regular',
        lastName: 'Reader',
        bio: 'Avid book reader and reviewer',
        favoriteGenres: ['Fiction', 'Mystery', 'Science Fiction']
      },
      {
        username: 'bookworm',
        email: 'bookworm@example.com',
        firstName: 'Sarah',
        lastName: 'Johnson',
        bio: 'Literature enthusiast and book club organizer',
        favoriteGenres: ['Classic Literature', 'Historical Fiction', 'Biography']
      },
      {
        username: 'fantasyfan',
        email: 'fantasy@example.com',
        firstName: 'Mike',
        lastName: 'Chen',
        bio: 'Fantasy and sci-fi lover, always looking for the next great adventure',
        favoriteGenres: ['Fantasy', 'Science Fiction', 'Adventure']
      },
      {
        username: 'criticalreader',
        email: 'critic@example.com',
        firstName: 'Emma',
        lastName: 'Williams',
        bio: 'Professional book critic and literary analyst',
        favoriteGenres: ['Literary Fiction', 'Contemporary', 'Poetry']
      },
      {
        username: 'youngadult',
        email: 'ya@example.com',
        firstName: 'Alex',
        lastName: 'Taylor',
        bio: 'Young adult fiction enthusiast and aspiring writer',
        favoriteGenres: ['Young Adult', 'Romance', 'Dystopian']
      }
    ];

    for (const user of userData) {
      const userPassword = 'User123';
      const newUser = new User({
        ...user,
        password: userPassword,
        role: 'user',
        avatar: `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=4CAF50&color=fff`
      });

      await newUser.save();
      users.push(newUser);
    }

    console.log(`${users.length} regular users created`);

    // Sample books data
    const books = [
      {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        description: 'To Kill a Mockingbird is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature. The plot and characters are loosely based on Lee\'s observations of her family, her neighbors and an event that occurred near her hometown of Monroeville, Alabama, in 1936, when she was ten.',
        genre: 'Fiction',
        subGenres: ['Classic', 'Coming-of-age'],
        publishedDate: new Date('1960-07-11'),
        isbn: '9780061120084',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg',
        publisher: 'J. B. Lippincott & Co.',
        language: 'English',
        pages: 281,
        price: 12.99,
        currency: 'USD',
        featured: true,
        tags: ['classic', 'pulitzer', 'racism', 'southern'],
        addedBy: admin._id
      },
      {
        title: '1984',
        author: 'George Orwell',
        description: 'Nineteen Eighty-Four: A Novel, often published as 1984, is a dystopian novel by English novelist George Orwell. It was published on 8 June 1949 by Secker & Warburg as Orwell\'s ninth and final book completed in his lifetime. The story was mostly written at Barnhill, a farmhouse on the Scottish island of Jura, at times while Orwell suffered from severe tuberculosis.',
        genre: 'Fiction',
        subGenres: ['Dystopian', 'Political fiction'],
        publishedDate: new Date('1949-06-08'),
        isbn: '9780451524935',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
        publisher: 'Secker & Warburg',
        language: 'English',
        pages: 328,
        price: 10.99,
        currency: 'USD',
        featured: true,
        tags: ['dystopian', 'totalitarianism', 'surveillance', 'classic'],
        addedBy: admin._id
      },
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        description: 'The Great Gatsby is a 1925 novel by American writer F. Scott Fitzgerald. Set in the Jazz Age on Long Island, the novel depicts narrator Nick Carraway\'s interactions with mysterious millionaire Jay Gatsby and Gatsby\'s obsession to reunite with his former lover, Daisy Buchanan.',
        genre: 'Fiction',
        subGenres: ['Classic', 'Literary fiction'],
        publishedDate: new Date('1925-04-10'),
        isbn: '9780743273565',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg',
        publisher: 'Charles Scribner\'s Sons',
        language: 'English',
        pages: 180,
        price: 9.99,
        currency: 'USD',
        featured: false,
        tags: ['classic', 'american dream', 'jazz age', 'wealth'],
        addedBy: admin._id
      },
      {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        description: 'The Hobbit, or There and Back Again is a children\'s fantasy novel by English author J. R. R. Tolkien. It was published on 21 September 1937 to wide critical acclaim, being nominated for the Carnegie Medal and awarded a prize from the New York Herald Tribune for best juvenile fiction.',
        genre: 'Fantasy',
        subGenres: ['High fantasy', 'Adventure'],
        publishedDate: new Date('1937-09-21'),
        isbn: '9780547928227',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg',
        publisher: 'George Allen & Unwin',
        language: 'English',
        pages: 310,
        price: 14.99,
        currency: 'USD',
        featured: true,
        tags: ['fantasy', 'adventure', 'dragons', 'quest'],
        addedBy: admin._id
      },
      {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        description: 'Pride and Prejudice is an 1813 romantic novel of manners written by Jane Austen. The novel follows the character development of Elizabeth Bennet, the dynamic protagonist of the book who learns about the repercussions of hasty judgments and comes to appreciate the difference between superficial goodness and actual goodness.',
        genre: 'Romance',
        subGenres: ['Classic', 'Regency romance'],
        publishedDate: new Date('1813-01-28'),
        isbn: '9780141439518',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg',
        publisher: 'T. Egerton, Whitehall',
        language: 'English',
        pages: 432,
        price: 8.99,
        currency: 'USD',
        featured: false,
        tags: ['classic', 'romance', 'social criticism', 'regency'],
        addedBy: admin._id
      },
      {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        description: 'The Catcher in the Rye is a novel by J. D. Salinger, partially published in serial form in 1945–1946 and as a novel in 1951. It was originally intended for adults but is often read by adolescents for its themes of angst, alienation, and as a critique on superficiality in society.',
        genre: 'Fiction',
        subGenres: ['Coming-of-age', 'Literary fiction'],
        publishedDate: new Date('1951-07-16'),
        isbn: '9780316769488',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780316769488-L.jpg',
        publisher: 'Little, Brown and Company',
        language: 'English',
        pages: 277,
        price: 11.99,
        currency: 'USD',
        featured: false,
        tags: ['coming-of-age', 'alienation', 'adolescence', 'identity'],
        addedBy: admin._id
      },
      {
        title: 'Harry Potter and the Philosopher\'s Stone',
        author: 'J.K. Rowling',
        description: 'Harry Potter and the Philosopher\'s Stone is a fantasy novel written by British author J. K. Rowling. The first novel in the Harry Potter series and Rowling\'s debut novel, it follows Harry Potter, a young wizard who discovers his magical heritage on his eleventh birthday, when he receives a letter of acceptance to Hogwarts School of Witchcraft and Wizardry.',
        genre: 'Fantasy',
        subGenres: ['Young Adult', 'Adventure'],
        publishedDate: new Date('1997-06-26'),
        isbn: '9780747532743',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780747532743-L.jpg',
        publisher: 'Bloomsbury',
        language: 'English',
        pages: 223,
        price: 15.99,
        currency: 'USD',
        featured: true,
        tags: ['magic', 'wizards', 'school', 'friendship'],
        addedBy: admin._id
      },
      {
        title: 'The Da Vinci Code',
        author: 'Dan Brown',
        description: 'The Da Vinci Code is a 2003 mystery thriller novel by Dan Brown. It follows symbologist Robert Langdon and cryptologist Sophie Neveu after a murder in the Louvre Museum in Paris causes them to become involved in a battle between the Priory of Sion and Opus Dei over the possibility of Jesus Christ and Mary Magdalene having had a child together.',
        genre: 'Thriller',
        subGenres: ['Mystery', 'Conspiracy fiction'],
        publishedDate: new Date('2003-03-18'),
        isbn: '9780307474278',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780307474278-L.jpg',
        publisher: 'Doubleday',
        language: 'English',
        pages: 454,
        price: 13.99,
        currency: 'USD',
        featured: false,
        tags: ['mystery', 'conspiracy', 'art', 'religion'],
        addedBy: admin._id
      },
      {
        title: 'The Hunger Games',
        author: 'Suzanne Collins',
        description: 'The Hunger Games is a 2008 dystopian novel by the American writer Suzanne Collins. It is written in the perspective of 16-year-old Katniss Everdeen, who lives in the future, post-apocalyptic nation of Panem in North America. The Capitol, a highly advanced metropolis, exercises political control over the rest of the nation.',
        genre: 'Science Fiction',
        subGenres: ['Dystopian', 'Young Adult'],
        publishedDate: new Date('2008-09-14'),
        isbn: '9780439023481',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780439023481-L.jpg',
        publisher: 'Scholastic Press',
        language: 'English',
        pages: 374,
        price: 12.99,
        currency: 'USD',
        featured: true,
        tags: ['dystopian', 'survival', 'competition', 'rebellion'],
        addedBy: admin._id
      },
      {
        title: 'The Alchemist',
        author: 'Paulo Coelho',
        description: 'The Alchemist is a novel by Brazilian author Paulo Coelho that was first published in 1988. Originally written in Portuguese, it became a widely translated international bestseller. An allegorical novel, The Alchemist follows a young Andalusian shepherd in his journey to the pyramids of Egypt, after having a recurring dream of finding a treasure there.',
        genre: 'Fiction',
        subGenres: ['Fantasy', 'Adventure', 'Quest'],
        publishedDate: new Date('1988-01-01'),
        isbn: '9780062315007',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg',
        publisher: 'HarperOne',
        language: 'English',
        pages: 208,
        price: 10.99,
        currency: 'USD',
        featured: false,
        tags: ['philosophy', 'quest', 'spirituality', 'destiny'],
        addedBy: admin._id
      },
      {
        title: 'Dune',
        author: 'Frank Herbert',
        description: 'Dune is a 1965 science fiction novel by American author Frank Herbert, originally published as two separate serials in Analog magazine. It tied for the Hugo Award in 1966, and won the inaugural Nebula Award for Best Novel. It is the first installment of the Dune saga, and in 2003 was cited as the world\'s best-selling science fiction novel.',
        genre: 'Science Fiction',
        subGenres: ['Space Opera', 'Political fiction'],
        publishedDate: new Date('1965-08-01'),
        isbn: '9780441172719',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
        publisher: 'Chilton Books',
        language: 'English',
        pages: 688,
        price: 16.99,
        currency: 'USD',
        featured: true,
        tags: ['space', 'politics', 'desert', 'prophecy'],
        addedBy: admin._id
      },
      {
        title: 'The Girl with the Dragon Tattoo',
        author: 'Stieg Larsson',
        description: 'The Girl with the Dragon Tattoo is a psychological thriller novel by Swedish author and journalist Stieg Larsson, which was published posthumously in 2005 to become an international bestseller. It is the first book in the Millennium series.',
        genre: 'Thriller',
        subGenres: ['Crime', 'Mystery'],
        publishedDate: new Date('2005-08-01'),
        isbn: '9780307269751',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780307269751-L.jpg',
        publisher: 'Norstedts Förlag',
        language: 'English',
        pages: 590,
        price: 14.99,
        currency: 'USD',
        featured: false,
        tags: ['crime', 'hacker', 'journalist', 'sweden'],
        addedBy: admin._id
      },
      {
        title: 'The Kite Runner',
        author: 'Khaled Hosseini',
        description: 'The Kite Runner is the first novel by Afghan-American author Khaled Hosseini. Published in 2003 by Riverhead Books, it tells the story of Amir, a young boy from the Wazir Akbar Khan district of Kabul, whose closest friend is Hassan.',
        genre: 'Fiction',
        subGenres: ['Historical fiction', 'Drama'],
        publishedDate: new Date('2003-05-29'),
        isbn: '9781594631931',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9781594631931-L.jpg',
        publisher: 'Riverhead Books',
        language: 'English',
        pages: 371,
        price: 13.99,
        currency: 'USD',
        featured: false,
        tags: ['afghanistan', 'friendship', 'redemption', 'war'],
        addedBy: admin._id
      },
      {
        title: 'Gone Girl',
        author: 'Gillian Flynn',
        description: 'Gone Girl is a thriller novel by American writer Gillian Flynn. It was published by Crown Publishing Group in June 2012. The novel was popular and made the New York Times Best Seller list. The sense of suspense in the novel comes from whether Nick Dunne is responsible for the disappearance of his wife Amy.',
        genre: 'Thriller',
        subGenres: ['Psychological thriller', 'Mystery'],
        publishedDate: new Date('2012-06-05'),
        isbn: '9780307588364',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780307588364-L.jpg',
        publisher: 'Crown Publishing Group',
        language: 'English',
        pages: 419,
        price: 15.99,
        currency: 'USD',
        featured: true,
        tags: ['psychological', 'marriage', 'deception', 'unreliable narrator'],
        addedBy: admin._id
      },
      {
        title: 'The Book Thief',
        author: 'Markus Zusak',
        description: 'The Book Thief is a 2005 historical fiction novel by Australian author Markus Zusak and is his most popular work. Published in 2005, The Book Thief became an international bestseller and was translated into 63 languages and sold 16 million copies.',
        genre: 'Historical Fiction',
        subGenres: ['Young Adult', 'War fiction'],
        publishedDate: new Date('2005-09-01'),
        isbn: '9780375842207',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780375842207-L.jpg',
        publisher: 'Picador',
        language: 'English',
        pages: 552,
        price: 12.99,
        currency: 'USD',
        featured: false,
        tags: ['wwii', 'nazi germany', 'books', 'death'],
        addedBy: admin._id
      }
    ];

    // Insert books
    const savedBooks = await Book.insertMany(books);
    console.log(`${savedBooks.length} books added`);

    // Create sample reviews
    const reviews = [
      {
        bookId: savedBooks[0]._id, // To Kill a Mockingbird
        userId: users[0]._id, // reader
        rating: 5,
        title: 'A Timeless Classic',
        comment: 'Harper Lee\'s masterpiece remains as relevant today as it was when first published. The story of Scout Finch and her father Atticus is beautifully told, addressing themes of racism, morality, and growing up in the American South. The character development is exceptional, and Lee\'s writing style is both accessible and profound.',
        pros: ['Excellent character development', 'Important social themes', 'Beautiful prose'],
        cons: ['Some dated language'],
        recommended: true
      },
      {
        bookId: savedBooks[1]._id, // 1984
        userId: users[1]._id, // bookworm
        rating: 5,
        title: 'Chillingly Prophetic',
        comment: 'Orwell\'s dystopian vision feels more relevant than ever in our digital age. The concepts of Big Brother, thoughtcrime, and doublethink have become part of our cultural lexicon for good reason. This book is a powerful warning about totalitarianism and the importance of individual freedom.',
        pros: ['Thought-provoking themes', 'Influential concepts', 'Masterful world-building'],
        cons: ['Can be depressing', 'Slow start'],
        recommended: true
      },
      {
        bookId: savedBooks[2]._id, // The Great Gatsby
        userId: users[2]._id, // fantasyfan
        rating: 4,
        title: 'Beautiful but Melancholic',
        comment: 'Fitzgerald\'s prose is absolutely gorgeous, and his portrayal of the Jazz Age is vivid and captivating. The story of Jay Gatsby\'s pursuit of the American Dream is both tragic and beautiful. While not my usual genre, I found myself drawn into the world of excess and longing.',
        pros: ['Stunning prose', 'Great atmosphere', 'Complex characters'],
        cons: ['Somewhat slow paced', 'Depressing ending'],
        recommended: true
      },
      {
        bookId: savedBooks[3]._id, // The Hobbit
        userId: users[2]._id, // fantasyfan
        rating: 5,
        title: 'The Perfect Fantasy Adventure',
        comment: 'Tolkien created something truly magical with The Hobbit. Bilbo\'s journey from comfortable hobbit-hole to brave adventurer is wonderfully told. The world-building is incredible, and you can see the foundations for the larger Middle-earth saga. A perfect introduction to fantasy literature.',
        pros: ['Amazing world-building', 'Great adventure story', 'Memorable characters'],
        cons: ['Some parts feel dated'],
        recommended: true
      },
      {
        bookId: savedBooks[4]._id, // Pride and Prejudice
        userId: users[3]._id, // criticalreader
        rating: 5,
        title: 'Austen at Her Best',
        comment: 'Jane Austen\'s wit and social commentary shine through in this romantic masterpiece. Elizabeth Bennet is one of literature\'s greatest heroines, and her relationship with Mr. Darcy is perfectly developed. The social satire is sharp and the dialogue sparkles with intelligence.',
        pros: ['Brilliant dialogue', 'Strong female protagonist', 'Social commentary'],
        cons: ['Slow by modern standards'],
        recommended: true
      },
      {
        bookId: savedBooks[5]._id, // The Catcher in the Rye
        userId: users[4]._id, // youngadult
        rating: 3,
        title: 'Important but Difficult',
        comment: 'I can see why this book is considered important, and Holden\'s voice is certainly unique. However, I found his constant complaining and negativity exhausting. The themes of alienation and growing up are well-explored, but the character himself is hard to like.',
        pros: ['Unique narrative voice', 'Important themes', 'Influential work'],
        cons: ['Unlikeable protagonist', 'Repetitive complaints', 'Dated slang'],
        recommended: false
      },
      {
        bookId: savedBooks[6]._id, // Harry Potter
        userId: users[4]._id, // youngadult
        rating: 5,
        title: 'Pure Magic',
        comment: 'This book started it all! Rowling created a world that feels completely real and magical at the same time. Harry\'s journey from unloved orphan to hero is compelling, and Hogwarts feels like a place you\'d want to visit. Perfect for readers of all ages.',
        pros: ['Incredible world-building', 'Great characters', 'Perfect pacing'],
        cons: ['Some plot conveniences'],
        recommended: true
      },
      {
        bookId: savedBooks[7]._id, // The Da Vinci Code
        userId: users[0]._id, // reader
        rating: 4,
        title: 'Page-Turner with Flaws',
        comment: 'Brown knows how to write a thriller that keeps you turning pages. The mystery is engaging and the historical elements are fascinating, even if not always accurate. While the writing isn\'t literary, it\'s effective for what it is - a fun, fast-paced adventure.',
        pros: ['Fast-paced plot', 'Interesting historical elements', 'Good mystery'],
        cons: ['Simplistic writing', 'Historical inaccuracies', 'Weak character development'],
        recommended: true
      },
      {
        bookId: savedBooks[8]._id, // The Hunger Games
        userId: users[4]._id, // youngadult
        rating: 4,
        title: 'Gripping Dystopian Tale',
        comment: 'Collins created a brutal but compelling world in Panem. Katniss is a strong protagonist, and the Games themselves are horrifyingly effective. The social commentary about media, violence, and inequality is sharp. A great start to the series.',
        pros: ['Strong female lead', 'Social commentary', 'Intense action'],
        cons: ['Violence can be disturbing', 'Some predictable elements'],
        recommended: true
      },
      {
        bookId: savedBooks[9]._id, // The Alchemist
        userId: users[1]._id, // bookworm
        rating: 3,
        title: 'Philosophical but Simple',
        comment: 'Coelho\'s fable about following your dreams is inspiring and beautifully written. The philosophical elements are thought-provoking, though sometimes the message feels heavy-handed. It\'s a quick read that will make you think about your own life journey.',
        pros: ['Inspiring message', 'Beautiful prose', 'Quick read'],
        cons: ['Sometimes preachy', 'Overly simplistic', 'Predictable plot'],
        recommended: true
      }
    ];

    // Insert reviews
    await Review.insertMany(reviews);
    console.log(`${reviews.length} reviews added`);

    // insertMany skips the save hooks, so calculate ratings and review counts here
    for (const book of savedBooks) {
      await book.updateRatingStats();
    }
    for (const user of users) {
      await User.updateOne({ _id: user._id }, { totalReviews: reviews.filter((r) => r.userId.equals(user._id)).length });
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};