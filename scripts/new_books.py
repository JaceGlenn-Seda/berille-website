"""Ten public-domain classics proposed as Berille demo editions.

Run:  python3 scripts/new_books.py
Writes supabase/new-books.sql (paste into the Supabase SQL editor once Warren approves).
All ten works are public domain in Kenya (author died 50+ years ago) and in the US (published before 1930).
Ratings and review counts are left empty on purpose: reviews must come from real readers.
"""
import json, pathlib

BOOKS = [
    dict(title="Confessions", slug="confessions", author="St. Augustine", years="c. 397–400", category="Memoir",
         colour="#5A3A22", pages=320, trim="5.5 × 8.5 in", price=950, featured=True,
         blurb="Written as one long prayer, Augustine's Confessions follows a brilliant, restless young man from North Africa through ambition, pleasure and philosophy to the garden in Milan where his life turned around. Honest about failure and alive with longing for God, it reads as freshly today as it did sixteen centuries ago.",
         author_bio="Augustine of Hippo (354–430) was born in Thagaste in North Africa, in present-day Algeria, and became bishop of Hippo. He is one of the most influential thinkers in Christian history.",
         quote="You have made us for yourself, and our heart is restless until it rests in you.",
         endures="Widely regarded as the first great autobiography of the Western world, and a reminder that some of the church's deepest thinkers were African."),
    dict(title="The Christian's Secret of a Happy Life", slug="christians-secret-of-a-happy-life", author="Hannah Whitall Smith", years="1875", category="Faith",
         colour="#2F4A3A", pages=240, trim="5 × 7.75 in", price=850, featured=False,
         blurb="A warm, practical book about trusting God with everyday life. Smith writes like a wise friend, gently showing how worry gives way to rest when we stop striving and start surrendering. Short chapters make it ideal for a chapter a day.",
         author_bio="Hannah Whitall Smith (1832–1911) was an American writer and speaker whose books on the life of faith have been read by generations of believers.",
         quote="",
         endures="In print for 150 years, it remains one of the most loved devotional books ever written by a woman."),
    dict(title="Holiness", slug="holiness", author="J. C. Ryle", years="1877", category="Faith",
         colour="#003366", pages=400, trim="5.5 × 8.5 in", price=950, featured=False,
         blurb="Plain, bold and searching, Holiness asks what it really means to grow in Christ. Ryle writes for ordinary believers, not scholars, covering sin, sanctification, spiritual battle and the cost of following Jesus with a pastor's clarity and urgency.",
         author_bio="John Charles Ryle (1816–1900) was the first Anglican Bishop of Liverpool, known for his clear, direct preaching and writing.",
         quote="",
         endures="Still one of the most widely read books on the Christian life, recommended in churches and Bible colleges around the world."),
    dict(title="Morning and Evening", slug="morning-and-evening", author="C. H. Spurgeon", years="1866", category="Faith",
         colour="#1E2A44", pages=740, trim="5.5 × 8.5 in", price=1200, featured=True,
         blurb="A short reading for every morning and every evening of the year, each built on a single verse of Scripture. Spurgeon's devotions are rich, encouraging and easy to pick up, perfect for a few quiet minutes at the start and end of the day.",
         author_bio="Charles Haddon Spurgeon (1834–1892) preached to thousands each week at the Metropolitan Tabernacle in London and remains one of the most read preachers in history.",
         quote="",
         endures="One of the best-loved daily devotionals in English, in print continuously since the 1860s."),
    dict(title="Orthodoxy", slug="orthodoxy", author="G. K. Chesterton", years="1908", category="Faith",
         colour="#6B2D2D", pages=180, trim="5 × 7.75 in", price=850, featured=False,
         blurb="Witty, surprising and joyful, Orthodoxy is Chesterton's account of how he came to believe that the Christian faith makes sense of the world. Full of paradox and humour, it is a book for thinkers, sceptics and anyone who enjoys a good argument.",
         author_bio="Gilbert Keith Chesterton (1874–1936) was an English writer, journalist and critic, famous for his wit and for the Father Brown detective stories.",
         quote="Angels can fly because they can take themselves lightly.",
         endures="Written when critics challenged Chesterton to state his own beliefs, it has become a classic of Christian apologetics."),
    dict(title="The Story of the Other Wise Man", slug="story-of-the-other-wise-man", author="Henry van Dyke", years="1895", category="Fiction",
         colour="#3B2F5C", pages=80, trim="4.5 × 7 in", price=450, featured=True,
         blurb="A fourth wise man, Artaban, sets out with three precious jewels for the newborn King, but every time he stops to help someone in need he falls further behind. A short, moving Christmas story about what it truly means to seek Jesus.",
         author_bio="Henry van Dyke (1852–1933) was an American pastor, author and Princeton professor.",
         quote="",
         endures="First shared as a Christmas reading at van Dyke's church in New York, it has been retold every Christmas for over a century."),
    dict(title="A Serious Call to a Devout and Holy Life", slug="serious-call-to-a-devout-and-holy-life", author="William Law", years="1729", category="Faith",
         colour="#2D3B36", pages=300, trim="5.5 × 8.5 in", price=850, featured=False,
         blurb="Law asks a simple, uncomfortable question: if we say we follow Christ, why do our days look like everyone else's? Through memorable character sketches, he calls readers to bring prayer, work, money and time under God's rule.",
         author_bio="William Law (1686–1761) was an English priest and writer whose devotional books shaped the spiritual revival of the eighteenth century.",
         quote="",
         endures="John Wesley drew on it, and Samuel Johnson said it was what first made him think seriously about faith."),
    dict(title="The Kneeling Christian", slug="kneeling-christian", author="An Unknown Christian", years="1924", category="Faith",
         colour="#4A3B2A", pages=130, trim="4.5 × 7 in", price=650, featured=False,
         blurb="A short, stirring book on prayer that asks why so many believers pray so little, and what changes when they do. Packed with stories of answered prayer, it is an invitation to make prayer the centre of the Christian life.",
         author_bio="Published anonymously in 1924, the author chose to remain unknown so that readers would focus on prayer rather than on the writer.",
         quote="",
         endures="A century on, it is still passed between friends and prayer groups as one of the most encouraging books on prayer."),
    dict(title="Quiet Talks on Prayer", slug="quiet-talks-on-prayer", author="S. D. Gordon", years="1904", category="Faith",
         colour="#2C4B5A", pages=250, trim="5 × 7.75 in", price=850, featured=False,
         blurb="Gentle, conversational chapters on what prayer is, why it matters and how to pray when it feels hard. Gordon writes the way he spoke, as a friend sitting beside you, and makes prayer feel both serious and possible.",
         author_bio="Samuel Dickey Gordon (1858–1936) was an American lay preacher and writer, best known for his popular \"Quiet Talks\" series.",
         quote="You can do more than pray after you have prayed, but you cannot do more than pray until you have prayed.",
         endures="Part of the \"Quiet Talks\" series that was read widely in homes and churches across the English-speaking world."),
    dict(title="The Life of God in the Soul of Man", slug="life-of-god-in-the-soul-of-man", author="Henry Scougal", years="1677", category="Faith",
         colour="#50443A", pages=100, trim="4.5 × 7 in", price=550, featured=False,
         blurb="Written as a letter to a friend, this short book explains that true faith is not rules or feelings but the very life of God growing inside a person. Clear, tender and deep, it can be read in an evening and remembered for a lifetime.",
         author_bio="Henry Scougal (1650–1678) was a Scottish minister and professor at the University of Aberdeen. He died at just 27.",
         quote="The worth and excellency of a soul is to be measured by the object of its love.",
         endures="George Whitefield said this little book first showed him that he must be born again."),
]


def sql_str(v):
    return "null" if v in (None, "") else "'" + str(v).replace("'", "''") + "'"


def write_sql(path):
    cols = "title, slug, author, category, blurb, author_bio, quote, cover_colour, pages, trim_size, binding, price_paperback, readable_online, rating, review_count, featured, demo, is_sample, status"
    rows = []
    for b in BOOKS:
        rows.append("  (" + ", ".join([
            sql_str(b["title"]), sql_str(b["slug"]), sql_str(b["author"]), sql_str(b["category"]),
            sql_str(b["blurb"]), sql_str(b["author_bio"]), sql_str(b["quote"]), sql_str(b["colour"]),
            str(b["pages"]), sql_str(b["trim"]), "'Paperback'", str(b["price"]), "true",
            "null", "0", "true" if b["featured"] else "false", "true", "false", "'live'",
        ]) + ")")
    sql = (
        "-- Ten public-domain classics as Berille demo editions (approved by Warren before running).\n"
        "-- Paste the whole file into Supabase → SQL Editor → Run. Safe to run again: it updates by slug.\n"
        "-- When copying from PowerShell use: Get-Content supabase\\new-books.sql -Raw -Encoding UTF8 | Set-Clipboard\n"
        "begin;\n"
        f"insert into public.books ({cols}) values\n" + ",\n".join(rows) + "\n"
        "on conflict (slug) do update set\n"
        "  title = excluded.title, author = excluded.author, category = excluded.category, blurb = excluded.blurb,\n"
        "  author_bio = excluded.author_bio, quote = excluded.quote, cover_colour = excluded.cover_colour,\n"
        "  pages = excluded.pages, trim_size = excluded.trim_size, price_paperback = excluded.price_paperback,\n"
        "  readable_online = excluded.readable_online, featured = excluded.featured, demo = excluded.demo,\n"
        "  status = excluded.status, updated_date = now();\n"
        "commit;\n"
    )
    pathlib.Path(path).write_text(sql, encoding="utf-8")


if __name__ == "__main__":
    root = pathlib.Path(__file__).resolve().parent.parent
    write_sql(root / "supabase" / "new-books.sql")
    (root / "data" / "new-books.json").write_text(json.dumps(BOOKS, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote supabase/new-books.sql and data/new-books.json")
