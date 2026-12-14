"use client"
import { media, rm } from "@/styles"
import styled from "styled-components"
import { StyledTitle } from "../PackagesView/PackagesView"
import { ArticleCard } from "../HomeView/screens/LatestNews/components/ArticleCard"
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs"

interface ArticlesViewProps {
    data: any
    pageData: any
}

export const ArticlesView = ({ data, pageData }: ArticlesViewProps) => {


    const breadcrumbs = pageData?.breadcrumbs?.map((breadcrumb: any) => (
        { label: breadcrumb.text, slug: breadcrumb.link }
    ))

    return (
        <StyledArticlesView>
            <Breadcrumbs
                items={[
                    ...(breadcrumbs || [])
                ]}
            />
            <StyledTitle tag="h1">
                {pageData?.Title}
            </StyledTitle>
            <StyledArticlesGrid>
                {(Array.isArray(data) ? data : []).map((article: any) => (
                    <ArticleCard key={article.id} article={article} />
                ))}
            </StyledArticlesGrid>
        </StyledArticlesView>
    )
}

const StyledArticlesView = styled.div`
    width: 100%;
    padding: ${rm(100)} ${rm(50)} ${rm(150)} ${rm(50)};

    ${media.md`
        padding: ${rm(100)} ${rm(25)} ${rm(150)};
    `}

    ${media.xsm`
        padding: ${rm(90)} ${rm(16)} ${rm(70)};
    `}
`

const StyledArticlesGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    column-gap: ${rm(10)};
    margin-top: ${rm(50)};

    ${media.md`
        grid-template-columns: repeat(3, minmax(0, 1fr));
    `}

    ${media.xsm`
        grid-template-columns: minmax(0, 1fr);
        margin-top: ${rm(30)};

        /* One column: a card's bottom divider already separates it from the
           next, so drop the top one to avoid a doubled dashed line. */
        >:not(:first-child) .dividerMain:first-of-type{
            display: none;
        }
    `}
`